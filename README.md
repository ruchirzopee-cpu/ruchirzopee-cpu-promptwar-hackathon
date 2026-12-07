# SchemeSaathi

**Tagline:** *Your Benefits. Your Rights. Made Simple.*

SchemeSaathi is a full-stack, AI-powered Indian government welfare scheme discovery, rule-based eligibility guidance, and multilingual simplification platform built for students, farmers, rural communities, women, job seekers, entrepreneurs, and citizens across India.

---

## Core Features

1. **Editorial Citizen Home (`/`)**: Hero with AI-powered search bar, category quick links, featured verified schemes, 3-step workflow overview, live AI assistant preview, and official-source trust notices.
2. **Explore Verified Schemes (`/schemes`)**: Searchable directory across 8 welfare categories (`Education`, `Agriculture`, `Women Empowerment`, `Healthcare`, `Employment`, `Business`, `Housing`, `Social Welfare`) with Central/State level, target beneficiary, and State/UT filters plus pagination (`Load More`).
3. **Smart Eligibility Finder (`/eligibility`)**: Privacy-first 3-step questionnaire comparing non-sensitive user answers against deterministic eligibility rules, explicitly separating **Matching Conditions**, **Unknown / Unverified Conditions**, and **Conditions Not Satisfied**—without ever requesting Aadhaar, PAN, or bank details.
4. **Multilingual AI Scheme Assistant (`/assistant`)**: Retrieval-grounded conversational assistant supporting **English** and **all 22 scheduled Indian languages** (with RTL layout support for Urdu, Noto Sans Unicode fonts, `"AI translated"` badges, preserved official scheme names/URLs, and retry error handling).
5. **AI Government Document Simplifier (`/simplifier`)**: Side-by-side **Before & After** comparison workspace where citizens can paste government notices or circulars to extract a short summary, plain-language explanation, eligibility conditions, required documents, application steps, and only dates explicitly present in the source text.
6. **Detailed Scheme Information Page (`/schemes/:slug`)**: Displays verified overview, purpose, benefits, eligibility, application steps, official application website, official source URL, last verified date, an interactive browser-saved document checklist (`localStorage`), and `"Information not verified"` fallbacks whenever fields are unverified or missing.

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, Noto Sans (Indic + Arabic/Urdu subsets)
- **Backend**: Node.js 22+, Express.js, REST API (`/api/schemes/*`, `/api/ai/*`, `/api/health`)
- **AI Engine**: Server-side `@google/genai` (`gemini-4-hydrogen`) with structured JSON schemas and external `OPENAI_API_KEY` fallback (`gpt-4o-mini`)
- **Database**: Supabase PostgreSQL (`supabase/schema.sql`) with Row Level Security (RLS) and automatic curated verified fallback (`backend/data/verifiedSchemes.ts`)

---

## Security & Information Quality Safeguards

- **Server-Only Secrets**: `GEMINI_API_KEY`, `OPENAI_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are read solely on the server via `process.env`; no sensitive keys are bundled into `dist/`.
- **Request Validation & Payload Limits**: Express JSON limit (`48kb`), `8,000`-character limit with HTTP `413` handling on document simplification, strict slug/URL format validation, and automatic rejection of accidental Aadhaar, PAN, or bank account numbers.
- **Rate Limiting & CORS**: `express-rate-limit` (`60 req/min` on `/api`, `20 req/min` on `/api/ai`), origin-checked CORS (`ALLOWED_ORIGINS` + `APP_URL`), and safe JSON error handlers that never leak stack traces.
- **Prompt Injection Defense**: Untrusted user documents, chat prompts, translation text, and profile inputs are enclosed in XML boundaries with strict system instructions and post-generation URL allowlist verification.
- **Data Freshness & Non-Fabrication**: Every verified scheme includes an official `.gov.in` / `.org.in` source URL and `last_verified_at` date; records older than 180 days or marked unverified are automatically flagged for re-verification and excluded from eligibility recommendations.

---

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` (never commit `.env`):
   - `GEMINI_API_KEY` — Gemini API key for server-side AI endpoints
   - `OPENAI_API_KEY` — Optional fallback key for external OpenAI hosting
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` — Optional Supabase PostgreSQL credentials (server-side only)
   - `ALLOWED_ORIGINS` — Optional comma-separated allowed frontend origins for production CORS

3. **Set up Supabase PostgreSQL (optional)**:
   - Run `supabase/schema.sql` inside your Supabase SQL Editor.
   - Public `anon`/`authenticated` access is limited to `SELECT` where `verification_status = 'verified'`; writes require `service_role`.
   - When Supabase variables are omitted, SchemeSaathi serves its curated verified dataset (`backend/data/verifiedSchemes.ts`).

4. **Run development server (port 3000)**:
   ```bash
   npm run dev
   ```

5. **Run verification checks & production build**:
   ```bash
   npm run lint
   npm run build
   ```

---

## API Reference

- `GET /api/health` — Service health, AI configuration status, and active data store mode (`supabase` or `verified-local`)
- `GET /api/schemes` — Search, filter (`category`, `governmentLevel`, `targetAudience`, `state`), and paginate (`page`, `limit`) scheme records
- `GET /api/schemes/:slug` — Retrieve a single scheme record by slug
- `POST /api/schemes/eligibility-check` — Deterministic rule-based eligibility comparison
- `POST /api/ai/chat` — Retrieval-grounded multilingual AI scheme assistant
- `POST /api/ai/explain-scheme` — Multilingual plain-language summary for a verified scheme
- `POST /api/ai/translate` — Translate scheme details while preserving official names and source URLs
- `POST /api/ai/simplify-document` — Simplify user-pasted notices into structured checklists (max 8,000 chars)
- `POST /api/ai/eligibility-help` — Grounded AI explanation of rule-based matches

---

## Deployment (Render + Vercel)

### Option A: Render (Unified Full-Stack or Backend API)
`render.yaml` is preconfigured for Render:
1. Create a new **Blueprint** or **Web Service** in Render pointing to this repository.
2. Set **Build Command** to `npm install && npm run build` and **Start Command** to `npm start`.
3. Add secret environment variables in Render (`GEMINI_API_KEY`, optional `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ALLOWED_ORIGINS` containing your Vercel frontend origin).
4. Render verifies readiness via `/api/health`.

### Option B: Vercel (Full-Stack Frontend + Serverless API)
`vercel.json` and `api/index.ts` are preconfigured for unified Vercel deployment:
1. Import this repository in Vercel (Root Directory `./`, Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`).
2. Add your server-side environment variables in Vercel Project Settings (`GEMINI_API_KEY`, and optionally `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Deploy — Vercel serves the Vite frontend from `dist/` and routes all `/api/*` requests to `api/index.ts`.
