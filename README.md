# CARBONSTEP
Small Actions. Measurable Impact.

Quick look: double-click `CARBONSTEP.html` (everything except Gemini AI). Rebuild it with `npm run standalone`. Needs Node 20.19+ or 22.12+ for the commands below.

Run: `npm install`, then `npm run dev` (UI only). For Gemini locally: copy `.env.example` to `.env.local`, add the key, run `npx vercel dev`.

Deploy: push to GitHub, import in Vercel (framework: Vite), add `GEMINI_API_KEY` and optionally `GEMINI_MODEL` under Environment Variables, deploy. Redeploy after changing them.
