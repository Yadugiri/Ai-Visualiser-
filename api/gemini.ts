/**
 * The only place that talks to Gemini.
 *
 * WHAT: a small program that runs on the server (a Vercel Function), not in the browser.
 * WHY:  everything in the browser can be read by visitors. The Gemini key must stay
 *       secret, so only this file uses it and the page never receives it.
 * HOW:  1. The page sends a POST request to /api/gemini with an "action".
 *       2. This file checks the passcode, then asks Gemini using the secret key.
 *       3. Only the answer goes back to the page.
 *
 * Settings (environment variables):
 *   GEMINI_API_KEY  required  your Gemini key
 *   APP_PASSCODE    optional  when set, visitors must type it before using the AI
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import { ApiError, GoogleGenAI, Modality, Type } from '@google/genai';

// Google retires models over time. When one stops working, change its name here.
// Current list: https://ai.google.dev/gemini-api/docs/deprecations
const IMAGE_MODEL = 'gemini-3.1-flash-lite-image';
const TEXT_MODEL = 'gemini-3.5-flash-lite';

const MAX_TEXT_LENGTH = 4000;

/** An error with a message that is safe and useful to show on the page. */
class UserError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Compares two texts in constant time, so the response time gives no hints. */
function isSameText(a: string, b: string): boolean {
  const hash = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function checkPasscode(request: Request) {
  const passcode = process.env.APP_PASSCODE;
  if (!passcode) return;
  // The page encodes the passcode because headers only allow simple characters
  const given = request.headers.get('x-app-passcode') ?? '';
  if (!isSameText(given, encodeURIComponent(passcode))) {
    throw new UserError('The passcode is missing or wrong.', 401);
  }
}

function readText(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new UserError('Some text is missing.', 400);
  if (value.length > MAX_TEXT_LENGTH) throw new UserError('The text is too long.', 400);
  return value.trim();
}

async function generateImage(ai: GoogleGenAI, body: any): Promise<Response> {
  const prompt = readText(body.prompt);
  if (typeof body.image !== 'string' || !body.image) throw new UserError('The sketch is missing.', 400);

  const response = await ai.models.generateContent({
    model: IMAGE_MODEL,
    contents: {
      parts: [{ inlineData: { data: body.image, mimeType: 'image/jpeg' } }, { text: prompt }],
    },
    config: { responseModalities: [Modality.IMAGE] },
  });

  // The answer can start with text, so look for the image instead of taking the first part
  const parts = response.candidates?.[0]?.content?.parts ?? [];
  const image = parts.find((part) => part.inlineData?.data)?.inlineData;
  if (!image) throw new UserError('Gemini sent no image back. Try describing it differently.', 502);

  // Vercel limits a normal answer to 4.5 MB but not a streamed one, so stream the image
  const bytes = Buffer.from(image.data!, 'base64');
  const stream = new ReadableStream({
    start(controller) {
      const CHUNK = 64 * 1024;
      for (let i = 0; i < bytes.length; i += CHUNK) controller.enqueue(bytes.subarray(i, i + CHUNK));
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': image.mimeType || 'image/png' } });
}

async function generateIdeas(ai: GoogleGenAI, body: any): Promise<Response> {
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Generate 5 detailed, creative prompts for an AI image generator based on the core idea: "${readText(body.text)}". The prompts should be suitable for generating architectural or interior design visualizations. Focus on lighting, materials, style, and mood.`,
    // Ask for a list of texts. Splitting one text at commas cut each idea into pieces.
    config: {
      responseMimeType: 'application/json',
      responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
  });
  return Response.json({ ideas: JSON.parse(response.text || '[]') });
}

async function correctGrammar(ai: GoogleGenAI, body: any): Promise<Response> {
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Correct the grammar of the following text, keeping the meaning the same. Only return the corrected text, with no extra explanation or quotation marks: "${readText(body.text)}"`,
  });
  return Response.json({ text: (response.text || '').trim() });
}

/** Gemini sends its errors as JSON text. This takes out the readable part. */
function getGeminiMessage(error: ApiError): string {
  try {
    return JSON.parse(error.message).error.message;
  } catch {
    return 'Gemini could not handle the request.';
  }
}

/** Runs for every POST request to /api/gemini. */
export async function POST(request: Request): Promise<Response> {
  try {
    checkPasscode(request);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new UserError('GEMINI_API_KEY is not set on the server. See README.md.', 503);
    }

    const body = await request.json().catch(() => null);
    const ai = new GoogleGenAI({ apiKey });
    switch (body?.action) {
      case 'image':
        return await generateImage(ai, body);
      case 'ideas':
        return await generateIdeas(ai, body);
      case 'grammar':
        return await correctGrammar(ai, body);
      default:
        throw new UserError('Unknown request.', 400);
    }
  } catch (error) {
    if (error instanceof UserError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error); // Shown in the Vercel logs
    if (error instanceof ApiError) {
      return Response.json({ error: getGeminiMessage(error) }, { status: 502 });
    }
    return Response.json({ error: 'Something went wrong on the server.' }, { status: 500 });
  }
}
