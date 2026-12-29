# Capyterra website

A clothing-rack shop: drag the hangers left and right, then tap (or pull down)
a shirt to take it off the rack and see its details.

## Run it
1. Install Node.js 18.18 or newer.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local` and put your WhatsApp number in it.
4. `npm run dev`, then open http://localhost:3000

## Deploy
Push the folder to GitHub and import it on vercel.com (free plan is fine).
Add `NEXT_PUBLIC_WA_NUMBER` under Project → Settings → Environment Variables.

## Edit
- Shirts, sayings, prices: `lib/products.ts` (add `price: 249000` to show a price)
- Shirt photos: `public/tees/<city>-front.webp` and `-back.webp`
  (replace with real product photos on a transparent background when you have them)
- Colours and fonts: `app/globals.css`
- Rack motion: `lib/rackEngine.js`
