# AI Visualiser

Draw a sketch or import an image, describe what you want, and Gemini turns it into a realistic picture.

## Run it on your computer

You need [Node.js](https://nodejs.org).

1. Install the packages: `npm install`
2. Create a file named `.env.local` with your Gemini API key: `GEMINI_API_KEY=your-key`
3. Start the app: `npm run dev`, then open http://localhost:3000

Drawing works without a key. Generating images and ideas needs one.

## Change the brand

Edit `brand.ts`. It holds the name, logo, colours and font for the whole page.
Put your logo in a folder named `public` and set `logo: '/logo.svg'`.

## Which file does what

| File | What it does |
| --- | --- |
| `brand.ts` | Name, logo, colours, font |
| `index.html` | The buttons and panels on the page |
| `index.css` | How they look |
| `index.tsx` | What they do. The Gemini model names are at the top |

## Before you put it online

`npm run build` copies your Gemini key into the page, where any visitor can read it and spend your quota.
Before you publish, move the Gemini calls to a small server that keeps the key private.
