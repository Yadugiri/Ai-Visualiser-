# Neural Sketch

Draw a sketch or import an image, describe what you want, and Gemini turns it into a realistic picture.

## Run it on your computer

You need [Node.js](https://nodejs.org).

1. Install the packages: `npm install`
2. Create a file named `.env.local` with your Gemini API key: `GEMINI_API_KEY=your-key`
3. Start the app: `npm run dev`, then open http://localhost:3000

Drawing works without a key. Generating images and ideas needs one.

## Change the brand

Edit `brand.ts`. It holds the name, logo letter, colours and font for the whole page.
The values come from your brand folder (`BRAND.md` and `brand.css`).

## Which file does what

| File | What it does |
| --- | --- |
| `brand.ts` | Name, logo, colours, font |
| `index.html` | The buttons and panels on the page |
| `index.css` | How they look |
| `index.tsx` | What they do |
| `api/gemini.ts` | Talks to Gemini on the server and keeps the key secret. The model names are at the top |

## Put it online with Vercel

1. Go to https://vercel.com/new and import this GitHub repository.
2. Before you press Deploy, open **Environment Variables** and add:
   - `GEMINI_API_KEY`: your Gemini key
   - `APP_PASSCODE`: a long passcode of your choice. Visitors need it to use the AI, so strangers cannot spend your Gemini quota. Without it, anyone with the link can.
3. Press **Deploy**.

Vercel then redeploys by itself after every change to the `main` branch.
If you change a variable later, redeploy once so that it takes effect.
