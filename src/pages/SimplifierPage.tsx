import { AlertTriangle, Columns2, FileText, Globe, RotateCcw, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { simplifyDocument } from '../services/api';
import type { StructuredAIResponse } from '../types/scheme';
import { INDIAN_LANGUAGES } from '../utils/languages';

const MAX_DOCUMENT_CHARS = 8000;
const MIN_DOCUMENT_CHARS = 30;

const EXAMPLE_NOTICE_TEXT = `EXAMPLE NOTICE TEXT (For Demonstration Only):
Department of Higher Education — Post-Matric Scholarship Renewal Guidelines (Circular No. EDN-2026/14)
1. Eligibility: Students currently enrolled in recognized full-time undergraduate diploma or degree programmes whose annual parental/family income from all sources does not exceed Rs. 2,50,000 per annum, and who secured at least 50% marks in the previous annual examination, may submit a renewal application through the National Scholarship Portal (https://scholarships.gov.in/).
2. Required Documents: Applicants must upload (a) Income Certificate issued by a competent Tehsildar/Revenue Authority, (b) Previous academic year marksheet, (c) Institutional Bonafide Verification Letter, and (d) Active bank passbook copy linked for Direct Benefit Transfer (DBT).
3. Application Procedure: Log in using existing renewal credentials, update academic details, upload scanned PDFs, submit the form online, and hand over a printed copy to the Institute Nodal Officer for online verification.
4. Important Dates: Portal submission opens on 15 July 2026. Last date for student online submission is 31 October 2026, and Institute-level verification closes on 15 November 2026.`;

export default function SimplifierPage() {
  const { language, setLanguage } = useLanguage();
  const [documentText, setDocumentText] = useState('');
  const [submittedText, setSubmittedText] = useState('');
  const [result, setResult] = useState<StructuredAIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const trimmedLength = documentText.trim().length;
  const isTooLong = trimmedLength > MAX_DOCUMENT_CHARS;
  const isTooShort = trimmedLength < MIN_DOCUMENT_CHARS;

  async function runSimplification(textToSimplify: string) {
    const cleaned = textToSimplify.trim();
    if (cleaned.length < MIN_DOCUMENT_CHARS || cleaned.length > MAX_DOCUMENT_CHARS) return;

    setSubmittedText(cleaned);
    setLoading(true);
    setError('');

    try {
      const data = await simplifyDocument({
        documentText: cleaned,
        language,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to simplify the supplied text right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runSimplification(documentText);
  }

  function handleClear() {
    setDocumentText('');
    setSubmittedText('');
    setResult(null);
    setError('');
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Page Header & Inline Language Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
            AI Government Document Simplifier
          </h1>
          <p className="text-sm sm:text-base text-[#273642] mt-2 leading-relaxed">
            Paste government notices, circular paragraphs, or scheme descriptions below. SchemeSaathi breaks complicated official wording into a plain-language summary and structured checklist in <strong>{language}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#142B3B]/15 rounded-lg px-3 py-2 shrink-0 self-start md:self-auto">
          <Globe className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
          <label htmlFor="simplifier-language" className="text-xs font-medium text-[#0C1B29]">
            Output Language:
          </label>
          <select
            id="simplifier-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-semibold text-[#0C1B29] bg-transparent focus:outline-none cursor-pointer"
          >
            {INDIAN_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.name}>
                {lang.name === lang.nativeName
                  ? lang.name
                  : `${lang.nativeName} (${lang.name})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Input Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-[#142B3B]/12 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="simplifier-input"
            className="text-sm font-semibold text-[#0C1B29]"
          >
            Paste Official Notice, Circular, or Scheme Text
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setDocumentText(EXAMPLE_NOTICE_TEXT);
                setError('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-xs font-semibold text-[#0C1B29] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
              Example Text
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!documentText && !result && !error}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#142B3B]/15 text-xs font-semibold text-[#273642] hover:bg-[#F7F5EF] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="simplifier-input"
          rows={10}
          value={documentText}
          onChange={(e) => setDocumentText(e.target.value)}
          placeholder="Paste government circulars, eligibility paragraphs, application instructions, or required document lists here (do not enter Aadhaar, PAN, or bank account numbers)..."
          className="w-full p-4 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] leading-relaxed focus:bg-white focus:border-[#168C83] focus:outline-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span
              className={`text-xs tabular-nums block ${
                isTooLong ? 'text-red-700 font-semibold' : 'text-[#273642]/75'
              }`}
            >
              {documentText.length.toLocaleString()} / {MAX_DOCUMENT_CHARS.toLocaleString()} characters
              {isTooLong && ' — exceeds safe request limit; please shorten to under 8,000 characters.'}
            </span>
            <span className="text-[11px] text-[#273642]/70 block">
              User-pasted text is treated as unverified content. Never submit Aadhaar, PAN, or bank details.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || isTooShort || isTooLong}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            {loading ? `Simplifying in ${language}...` : 'Explain in Simple Language'}
          </button>
        </div>
      </form>

      {/* Before-and-After Comparison Section */}
      {loading || result || error ? (
        <section aria-label="Before and after comparison" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#0C1B29] flex items-center gap-2">
              <Columns2 className="w-5 h-5 text-[#12736B]" aria-hidden="true" />
              Before &amp; After Comparison
            </h2>
            <span className="text-xs text-[#273642]/75">
              Original user-supplied text compared alongside AI plain-language breakdown
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* BEFORE COLUMN */}
            <article className="bg-white rounded-xl border border-[#142B3B]/12 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F0ECE1] border-b border-[#142B3B]/10 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0C1B29]">
                    Before · Original Official Text
                  </h3>
                  <p className="text-[11px] text-[#273642]/75">
                    Unverified user-provided content ({submittedText.length.toLocaleString()} characters)
                  </p>
                </div>
              </div>
              <div className="p-5 sm:p-6 max-h-[620px] overflow-y-auto">
                <p className="text-sm text-[#273642] leading-relaxed whitespace-pre-line font-normal">
                  {submittedText || documentText}
                </p>
              </div>
            </article>

            {/* AFTER COLUMN */}
            <article className="bg-white rounded-xl border border-[#168C83]/35 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#D9F0EB]/65 border-b border-[#168C83]/20 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0C1B29]">
                    After · Simple Language Breakdown ({language})
                  </h3>
                  <p className="text-[11px] text-[#273642]/80">
                    Structured summary, eligibility, documents, steps, and explicit dates only
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {error ? (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2 text-sm text-red-900">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void runSimplification(submittedText || documentText)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#142B3B] text-white text-xs font-semibold hover:bg-[#0C1B29] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                ) : loading ? (
                  <div className="py-16 text-center">
                    <p className="text-base font-semibold text-[#0C1B29]">
                      Simplifying notice in {language}...
                    </p>
                    <p className="text-sm text-[#273642]/75 mt-1.5 max-w-sm mx-auto">
                      Extracting summary, simple explanation, eligibility conditions, required documents, application steps, and explicit dates without inventing details.
                    </p>
                  </div>
                ) : result ? (
                  <StructuredAiPanel data={result} isDocumentMode />
                ) : null}
              </div>
            </article>
          </div>
        </section>
      ) : (
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-4">
            What the Before &amp; After Breakdown Extracts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-[#273642]">
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">1. Short Summary</p>
              <p className="text-xs leading-relaxed">
                A 2–3 sentence overview capturing the main purpose of the circular or notice.
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">2. Simple Explanation</p>
              <p className="text-xs leading-relaxed">
                Complex official phrasing translated into everyday language in your selected Indian language or English.
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">3. Eligibility Conditions</p>
              <p className="text-xs leading-relaxed">
                Important eligibility rules explicitly written in the supplied text—never guessed.
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">4. Required Documents</p>
              <p className="text-xs leading-relaxed">
                Certificates, IDs, or bank/academic papers explicitly requested in the notice.
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">5. Application Steps</p>
              <p className="text-xs leading-relaxed">
                Ordered submission and verification steps described in the text.
              </p>
            </div>
            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
              <p className="font-semibold text-[#0C1B29] mb-1">6. Explicit Important Dates</p>
              <p className="text-xs leading-relaxed">
                Opening or closing dates strictly present in the source text; omitted dates are never assumed.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
