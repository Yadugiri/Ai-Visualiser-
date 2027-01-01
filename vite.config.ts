import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Runs api/gemini.ts on your own computer during "npm run dev".
 * WHY: Vercel runs the files in /api by itself, but Vite does not know about them.
 */
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/gemini', async (req, res) => {
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk);
          const { POST } = await server.ssrLoadModule('/api/gemini.ts');
          const answer: Response =
            req.method === 'POST'
              ? await POST(
                  new Request('http://localhost/api/gemini', {
                    method: 'POST',
                    headers: req.headers as Record<string, string>,
                    body: Buffer.concat(chunks),
                  }),
                )
              : new Response(null, { status: 405 });
          res.statusCode = answer.status;
          answer.headers.forEach((value, name) => res.setHeader(name, value));
          res.end(Buffer.from(await answer.arrayBuffer()));
        } catch (error) {
          console.error(error);
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load .env.local for the local API only. These values are never put in the page.
  const env = loadEnv(mode, process.cwd(), '');
  process.env.GEMINI_API_KEY ??= env.GEMINI_API_KEY;
  process.env.APP_PASSCODE ??= env.APP_PASSCODE ?? '';

  return {
    server: { port: 3000 },
    plugins: [localApi()],
  };
});
