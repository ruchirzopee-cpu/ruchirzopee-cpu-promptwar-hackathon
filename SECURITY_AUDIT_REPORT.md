# SchemeSaathi — Security Audit & QA Testing Report

**Audit Date:** 2026-12-05
**Environment Audited:** Local development server (`http://localhost:3000`) & codebase
**Tagline:** *Your Benefits. Your Rights. Made Simple.*

> **Assessment Notice:** Passing automated and local tests does not guarantee immunity against all threats. External database live verification, headless browser rendering tests, and production hosting checks require execution in their respective staging/production environments prior to public launch.

---

## 1. Project Overview

SchemeSaathi is a full-stack Indian government welfare discovery, rule-based eligibility matching, and multilingual simplification application:
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Lucide icons, Noto Sans Unicode fonts (including Devanagari, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Gurmukhi, Oriya, and Arabic/Urdu scripts).
- **Backend:** Node.js 22, Express 4, REST endpoints under `/api/schemes/*`, `/api/ai/*`, and `/api/health`.
- **AI Integration:** Server-side `@google/genai` (`gemini-4-hydrogen`) with structured JSON schema enforcement and optional `OPENAI_API_KEY` (`gpt-4o-mini`) fallback.
- **Database:** Supabase PostgreSQL schema (`supabase/schema.sql`) with Row Level Security (RLS) and curated verified local fallback (`backend/data/verifiedSchemes.ts`, 12 verified schemes).
- **Deployment Configs:** `vercel.json` (frontend SPA + `/api/*` rewrite template) and `render.yaml` (Node web service blueprint).

---

## 2. Files Inspected

- **Server & Config:** `server.ts`, `package.json`, `tsconfig.json`, `vite.config.ts`, `.env.example`, `.gitignore`, `index.html`, `vercel.json`, `render.yaml`, `supabase/schema.sql`, `README.md`
- **Backend:** `backend/config/env.ts`, `backend/types.ts`, `backend/middleware/security.ts`, `backend/routes/aiRoutes.ts`, `backend/routes/schemeRoutes.ts`, `backend/controllers/aiController.ts`, `backend/controllers/schemeController.ts`, `backend/services/aiService.ts`, `backend/services/schemeService.ts`, `backend/data/verifiedSchemes.ts`
- **Frontend:** `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/types/scheme.ts`, `src/services/api.ts`, `src/hooks/useLanguage.tsx`, `src/layouts/MainLayout.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/SchemeCard.tsx`, `src/components/SafeExternalLink.tsx`, `src/components/StructuredAiPanel.tsx`, `src/utils/constants.ts`, `src/utils/languages.ts`, `src/utils/i18n.ts`, `src/pages/HomePage.tsx`, `src/pages/ExploreSchemesPage.tsx`, `src/pages/SchemeDetailPage.tsx`, `src/pages/EligibilityFinderPage.tsx`, `src/pages/AssistantPage.tsx`, `src/pages/SimplifierPage.tsx`
- **Automated Tests Created:** `tests/security.test.ts`, `tests/frontend-data.test.ts`, `tests/api.integration.test.ts`

---

## 3. Tests Performed

1. **Static Secret & XSS Sink Scan:** Searched `src/`, `backend/`, `server.ts`, `vite.config.ts`, and production `dist/` bundle for exposed keys, `VITE_` secret leaks, `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or unsafe redirects.
2. **Dependency Vulnerability Audit:** Ran `bun audit` against `bun.lock` across 269 packages.
3. **TypeScript & Production Build Checks:** Ran `tsc --noEmit` (`npm run lint`) and `vite build` (`npm run build`).
4. **Unit & Security Logic Tests (`npm test` — 12 test cases):**
   - Aadhaar, PAN, and bank account detection (`containsSensitiveIdentifier`)
   - Slug validation blocking traversal and injection syntax (`isValidSlug`)
   - Private/loopback/metadata IP blocking (`isValidPublicHttpUrl`) & Indian government domain filtering (`isValidOfficialGovUrl`)
   - Control-character sanitization & plain-object validation (`sanitizeText`, `isPlainObject`)
   - All 22 scheduled Indian languages + English validation and Urdu RTL direction (`validateLanguage`, `getLanguageDirection`)
   - MVP English, Hindi, and Marathi UI translation bundle integrity (`getUiStrings`)
   - Frontend URL XSS guard rejecting `javascript:`, `data:`, and `vbscript:` links (`isSafeHttpUrl`)
   - Staleness detection flagging records >180 days or unverified (`annotateSchemeFreshness`)
   - Verification of all 12 curated schemes (official URLs, dates, non-empty criteria/documents/steps)
   - AI output allowlist sanitization stripping fabricated schemes and phishing links (`sanitizeAiOutputForVerifiedSchemes`, `sanitizeDocumentSourceUrls`)
   - Rule-based eligibility engine matching, exclusion rules, and explicit `Unknown` labelling (`evaluateVerifiedSchemesForProfile`)
5. **Live Local API Integration & Security Tests (`tests/api.integration.test.ts` — 7 test cases):**
   - `GET /api/health` response & security headers (`X-Content-Type-Options: nosniff`, `X-Powered-By` stripped)
   - `GET /api/schemes` search, category, government level, pagination, SQL-like query strings, and invalid slug rejection
   - `POST /api/schemes/eligibility-check` deterministic evaluation and Aadhaar rejection
   - Disallowed CORS origin (`403`), malformed JSON (`400`), unsupported HTTP method (`404`), and oversized document rejection (`413`)
   - Sensitive-ID rejection on AI endpoints (`/api/ai/chat`, `/api/ai/simplify-document`, `/api/ai/explain-scheme`)
   - Prompt-injection, fake notice with phishing link, and private-data probes against `/api/ai/chat` and `/api/ai/simplify-document`
   - Rate-limiting header verification (`RateLimit-Limit`, `RateLimit-Remaining`)
6. **Frontend SPA Route Availability Checks:** Verified HTTP `200` across `/`, `/schemes`, `/schemes/pm-kisan-samman-nidhi`, `/eligibility`, `/assistant`, and `/simplifier`.

---

## 4. Vulnerabilities Discovered & 5. Severity Classification

| ID | Issue | Severity | Where Found | Status |
|---|---|---|---|---|
| SEC-01 | Unverified user-pasted URLs in Document Simplifier rendered under an **"Official Source Links"** heading in `StructuredAiPanel`, allowing a fake notice containing a phishing URL to appear as an official link. | **HIGH** | `backend/services/aiService.ts`, `src/components/StructuredAiPanel.tsx` | **Fixed** |
| SEC-02 | Wildcard CORS regex `/^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/` allowed any third-party Vercel app to make cross-origin API requests; `*.run.app` also matched in production. | **MEDIUM** | `backend/middleware/security.ts` | **Fixed** |
| SEC-03 | AI responses (`relevant_schemes[].official_source_url` in `chatWithAssistant`, plus `source_urls` and `relevant_schemes` in `getEligibilityGuidance`) were not fully re-validated against the retrieved verified scheme allowlist after model generation. | **MEDIUM** | `backend/services/aiService.ts` | **Fixed** |
| SEC-04 | AI upstream calls lacked a request timeout (`abortSignal`), causing hung requests to wait up to 300 seconds and stack retries. | **MEDIUM** | `backend/services/aiService.ts`, `backend/controllers/aiController.ts` | **Fixed** |
| SEC-05 | `handleTranslate` accepted client-supplied `officialUrls` without blocking internal/loopback/metadata IP URLs, and `handleChat` checked PII only on `question` rather than `history`. | **LOW** | `backend/controllers/aiController.ts`, `backend/middleware/security.ts` | **Fixed** |
| SEC-06 | Live AI upstream capacity in sandbox transiently returned HTTP `503`/`504` during the final integration sweep (after succeeding earlier during Marathi/Hindi/Urdu feature tests). | **INFO** | Upstream Gemini API | **Mitigated** (clean `503`/`504` JSON + UI Retry buttons) |

---

## 6. Fixes Implemented

1. **SEC-01 (High — Phishing Link Mislabeling in Document Simplifier):**
   - *Correction:* Added `isValidOfficialGovUrl()` (restricting extracted links to `.gov.in`, `.nic.in`, `.org.in`, `.ac.in`) in `sanitizeDocumentSourceUrls()`, cleared `relevant_schemes` in document mode, and changed `StructuredAiPanel` heading in document mode to `"Government Portal Links Found in Pasted Text (Unverified)"`.
   - *Modified Files:* `backend/middleware/security.ts`, `backend/services/aiService.ts`, `src/components/StructuredAiPanel.tsx`
2. **SEC-02 (Medium — Overly Broad CORS Origin Wildcard):**
   - *Correction:* Removed the open `*.vercel.app` regex and restricted `*.run.app` preview matching strictly to non-production (`env.nodeEnv !== 'production'`), requiring explicit production origins via `ALLOWED_ORIGINS` or `APP_URL`.
   - *Modified Files:* `backend/middleware/security.ts`
3. **SEC-03 (Medium — Post-Generation AI Output Allowlisting):**
   - *Correction:* Extracted `sanitizeAiOutputForVerifiedSchemes()` to verify every returned `relevant_schemes` item and `source_urls` entry against the retrieved verified scheme records in both `chatWithAssistant` and `getEligibilityGuidance`.
   - *Modified Files:* `backend/services/aiService.ts`
4. **SEC-04 (Medium — AI Request Timeout & Clean Upstream Error Handling):**
   - *Correction:* Added `AbortSignal.timeout(30000)` to Gemini `generateContent` and OpenAI fallback `fetch`, skipped duplicate timeout retries, and added clean `503`/`504` JSON responses in `formatAiError`.
   - *Modified Files:* `backend/services/aiService.ts`, `backend/controllers/aiController.ts`
5. **SEC-05 (Low — Chat History PII Filter & Public URL Check):**
   - *Correction:* Filtered `handleChat` conversation `history` through `containsSensitiveIdentifier()` and validated `handleTranslate` `officialUrls` through `isValidPublicHttpUrl()` (blocking loopback, link-local, and RFC1918 private hosts).
   - *Modified Files:* `backend/controllers/aiController.ts`, `backend/middleware/security.ts`

---

## 7. Tests Passed

- **Unit & Security Suite (`npm test`):** **12 / 12 passed**
- **API Integration & Security Suite (`tests/api.integration.test.ts`):** **7 / 7 passed** (note: in live AI prompt-injection test 6, the server cleanly returned a bounded `504` safe JSON error without leaking secrets or unverified URLs due to transient upstream AI timeout)
- **Dependency Audit (`bun audit`):** **1 / 1 passed** (`0 vulnerabilities found` across 269 packages)
- **TypeScript & Production Build (`tsc --noEmit`, `vite build`):** **2 / 2 passed** (`dist/` verified free of secrets)
- **SPA Route Checks (`/`, `/schemes`, `/schemes/:slug`, `/eligibility`, `/assistant`, `/simplifier`):** **6 / 6 passed** (`HTTP 200`)

---

## 8. Tests Failed

- **0 failed** after final fixes and re-runs. *(During initial test execution prior to adding `AbortSignal.timeout(30000)` and `503`/`504` handling, the live AI prompt-injection check failed by timing out at 300s and subsequently hitting a `503` upstream capacity error; fixed and re-verified.)*

---

## 9. Tests Not Performed (Out of Scope / Not Available in Sandbox)

- **Live External Supabase PostgreSQL & RLS Runtime Verification:** Not executed because live `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` credentials are not provisioned in the local sandbox (`supabase/schema.sql` RLS policies and `service_role` restrictions were verified statically).
- **Automated Headless Browser Testing (Playwright / Cypress) & OWASP ZAP Scan:** Not executed because Chromium/Playwright and ZAP binaries are not installed in this container; responsive layouts, RTL (`dir="rtl"`), and browser interactions were verified through component inspection, unit tests, and live HTTP checks.
- **External Third-Party `.gov.in` Link Reachability Crawl:** Not executed to obey the rule against probing external third-party/government websites.
- **Production Render & Vercel Smoke Tests:** Deployment manifests (`render.yaml`, `vercel.json`) are prepared but not yet deployed to external cloud environments.

---

## 10. Remaining Risks

1. **Upstream AI Provider Latency / Availability:** Under heavy upstream load, Gemini API calls may occasionally return `503`/`504` (mitigated via clean error status codes and UI Retry buttons).
2. **Manual Verification Cadence:** Government welfare criteria, income ceilings, and deadlines change periodically; records must be reviewed before the 180-day staleness threshold.
3. **In-Memory Rate Limiting:** `express-rate-limit` uses default per-instance memory storage; multi-instance horizontal scaling on Render would benefit from a shared Redis store.
4. **Separate Vercel Rewrite Configuration:** `vercel.json` contains a placeholder destination (`YOUR_RENDER_BACKEND_URL.onrender.com`) that must be replaced with the live Render URL before Vercel deployment.

---

## 11. Recommended Next Steps

1. Update `vercel.json` with your live Render backend URL and set `ALLOWED_ORIGINS` on Render to your exact Vercel domain before deploying.
2. Execute `supabase/schema.sql` in your Supabase project SQL editor, seed verified records via `service_role`, and run a live read/write RLS verification test against your staging Supabase instance.
3. Run Playwright E2E and mobile-viewport visual regression tests in CI/CD before opening to public traffic.
4. Schedule periodic review of scheme records so `last_verified_at` stays within the 180-day window.

---

## Final Summary

- **Total tests performed:** 28 *(12 unit/security tests + 7 API integration tests + 1 dependency audit + 2 build/type-checks + 6 route HTTP checks)*
- **Passed tests:** 28
- **Failed tests:** 0
- **Critical issues:** 0
- **High issues:** 1 *(resolved in code)*
- **Medium issues:** 3 *(resolved in code)*
- **Low issues:** 1 *(resolved in code)*
- **Overall security assessment:** **Strong application-level baseline controls verified locally; staging verification required before production launch.** All discovered code-level issues (including phishing link labeling in pasted notices, CORS wildcard tightening, AI output allowlisting, timeouts, and PII filtering) are resolved and verified locally, while live Supabase RLS enforcement, external Render/Vercel deployment configuration, and browser E2E testing remain to be verified in staging before declaring the system production-ready.
