# SchemeSaathi

**Tagline:** *Your Benefits. Your Rights. Made Simple.*

SchemeSaathi is a full-stack, AI-powered Indian government welfare scheme discovery and simplification platform built for students, farmers, rural communities, women, job seekers, entrepreneurs, and general citizens.

---

## Key Features

- **Home & AI Search**: Editorial citizen landing page with instant AI-powered search, popular categories, featured verified schemes, and live AI preview.
- **Verified Scheme Directory (`/schemes`)**: Searchable and filterable directory covering 8 welfare categories (`Education`, `Agriculture`, `Women Empowerment`, `Healthcare`, `Employment`, `Business`, `Housing`, `Social Welfare`) plus Central/State and State/UT filters.
- **Privacy-First Eligibility Finder (`/eligibility`)**: Interactive 6-field questionnaire (never requesting Aadhaar, PAN, or bank account numbers) combining deterministic eligibility rule matching with grounded AI explanations and missing-information checklists.
- **Multilingual AI Scheme Assistant (`/assistant`)**: Session-aware conversational assistant supporting English and all 22 scheduled Indian languages with structured responses, official portal links, and machine-translation disclaimers.
- **Document Simplifier (`/simplifier`)**: Paste official government circulars or notices to extract plain-language summaries, eligibility requirements, mentioned documents, application steps, and explicitly stated deadlines.
- **Scheme Details (`/schemes/:slug`)**: Detailed official records showing purpose, benefits, eligibility, required documents, step-by-step application instructions, official source/application URLs, last verified date, and on-demand translation.

---

## Prerequisites

- Node.js 22+
- npm 10+
- Gemini API key (`GEMINI_API_KEY`) or external OpenAI API key (`OPENAI_API_KEY`)
- Optional: Supabase project (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`)

---

## Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (copy `.env.example` to `.env` locally without committing secrets):
   - `GEMINI_API_KEY` — Server-side Gemini API key (used by `@google/genai` with `gemini-4-hydrogen`)
   - `OPENAI_API_KEY` — Optional fallback key if deploying outside AI Studio without Gemini
   - `SUPABASE_URL` — Optional Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Optional Supabase service role key (server-side only)
   - `ALLOWED_ORIGINS` — Optional comma-separated production CORS origins

3. (Optional) Provision Supabase PostgreSQL table:
   - Open the SQL Editor in Supabase and execute `supabase/schema.sql` to create the `schemes` table and Row Level Security policies.
   - When Supabase credentials are omitted, SchemeSaathi serves its curated verified scheme dataset (`backend/data/verifiedSchemes.ts`).

4. Start the unified Express + Vite development server on port `3000`:
   ```bash
   npm run dev
   ```

5. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```

---

## Deployment

### Render (Backend / Full-Stack)
- Build Command: `npm install && npm run build`
- Start Command: `npm start` (`node server.ts` on Node 22+)
- Environment Variables: `NODE_ENV=production`, `GEMINI_API_KEY`, optional `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS`.

### Vercel (Frontend Static Option)
- Build Command: `npm run build`
- Output Directory: `dist`
- Configure `/api/*` rewrite or `VITE` proxy to point to your deployed Render backend URL if hosting frontend separately on Vercel.
