# Surveyor Daily Submissions Dashboard

A web dashboard with a built-in CORS-free API proxy (Express locally + Cloudflare Pages Functions in production) to track daily KoboToolbox form submissions per surveyor across **AKRSP (Goat Rearing & Poultry Farming)** and **Child Fund India (CFI Endline)**.

## Local Development

1. Copy `.env.example` to `.env` and set your Kobo API token:
   ```env
   KOBO_TOKEN=your_kobotoolbox_api_token
   ```
2. Install dependencies and start:
   ```bash
   npm install
   npm run build
   npm start
   ```
   Open **http://localhost:3001** (or `npm run dev` for hot-reloading at **http://localhost:5173**).

## Deploy Live on Cloudflare Pages (Free)

1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select the **`surveyor-dashboard`** repository.
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Under **Environment Variables (Production & Preview)**, add:
   - `KOBO_TOKEN` = your KoboToolbox API token
5. Click **Save and Deploy**. Cloudflare automatically deploys both the React frontend (`dist/`) and the edge proxy API (`functions/api/*`).
