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
  const { language, setLanguage, ui } = useLanguage();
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
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F7F1F0] tracking-tight">
            {ui.simplifier.title}
          </h1>
          <p className="text-sm sm:text-base text-[#BEB1B0] mt-2 leading-relaxed">
            {ui.simplifier.subtitlePrefix}{' '}
            <strong className="text-[#F7F1F0]">{language}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#21191C] border border-[#3A292D] rounded-lg px-3 py-2 shrink-0 self-start md:self-auto">
          <Globe className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
          <label htmlFor="simplifier-language" className="text-xs font-medium text-[#BEB1B0]">
            {ui.simplifier.outputLanguageLabel}
          </label>
          <select
            id="simplifier-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-semibold text-[#F7F1F0] bg-transparent focus:outline-none cursor-pointer"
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
        className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_12px_32px_rgba(8,5,7,0.42)] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="simplifier-input"
            className="text-sm font-semibold text-[#F7F1F0]"
          >
            {ui.simplifier.inputLabel}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setDocumentText(EXAMPLE_NOTICE_TEXT);
                setError('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#352126] hover:bg-[#462b32] border border-[#D99591]/40 text-xs font-semibold text-[#F7F1F0] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D99591]" aria-hidden="true" />
              {ui.simplifier.exampleTextBtn}
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!documentText && !result && !error}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#191416] border border-[#3A292D] text-xs font-semibold text-[#BEB1B0] hover:text-[#F7F1F0] hover:border-[#D99591]/55 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {ui.simplifier.clearBtn}
            </button>
          </div>
        </div>

        <textarea
          id="simplifier-input"
          rows={10}
          value={documentText}
          onChange={(e) => setDocumentText(e.target.value)}
          placeholder={ui.simplifier.placeholder}
          className="w-full p-4 rounded-lg bg-[#191416] border border-[#3A292D] text-sm text-[#F7F1F0] placeholder:text-[#BEB1B0]/65 leading-relaxed focus:bg-[#21191C] focus:border-[#D99591] focus:outline-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span
              className={`text-xs tabular-nums block ${
                isTooLong ? 'text-rose-300 font-semibold' : 'text-[#BEB1B0]/85'
              }`}
            >
              {documentText.length.toLocaleString()} / {MAX_DOCUMENT_CHARS.toLocaleString()}{' '}
              {ui.simplifier.charactersWord}
              {isTooLong && ` ${ui.simplifier.tooLongWarning}`}
            </span>
            <span className="text-[11px] text-[#BEB1B0]/75 block">
              {ui.simplifier.unverifiedWarning}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || isTooShort || isTooLong}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] disabled:opacity-50 text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            {loading
              ? `${ui.simplifier.simplifyingPrefix} ${language}...`
              : ui.simplifier.explainBtn}
          </button>
        </div>
      </form>

      {/* Before-and-After Comparison Section */}
      {loading || result || error ? (
        <section aria-label={ui.simplifier.comparisonTitle} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#F7F1F0] flex items-center gap-2">
              <Columns2 className="w-5 h-5 text-[#D99591]" aria-hidden="true" />
              {ui.simplifier.comparisonTitle}
            </h2>
            <span className="text-xs text-[#BEB1B0]/85">
              {ui.simplifier.comparisonSubtitle}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* BEFORE COLUMN */}
            <article className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_10px_28px_rgba(8,5,7,0.4)] overflow-hidden">
              <div className="px-5 py-3.5 bg-[#191416] border-b border-[#3A292D] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#F7F1F0]">
                    {ui.simplifier.beforeTitle}
                  </h3>
                  <p className="text-[11px] text-[#BEB1B0]/85">
                    {ui.simplifier.beforeSubtitlePrefix} (
                    {submittedText.length.toLocaleString()} {ui.simplifier.charactersWord})
                  </p>
                </div>
              </div>
              <div className="p-5 sm:p-6 max-h-[620px] overflow-y-auto">
                <p className="text-sm text-[#BEB1B0] leading-relaxed whitespace-pre-line font-normal">
                  {submittedText || documentText}
                </p>
              </div>
            </article>

            {/* AFTER COLUMN */}
            <article className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#D99591]/45 shadow-[0_12px_34px_rgba(168,117,117,0.18)] overflow-hidden">
              <div className="px-5 py-3.5 bg-[#352126]/70 border-b border-[#D99591]/30 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#F7F1F0]">
                    {ui.simplifier.afterTitlePrefix} ({language})
                  </h3>
                  <p className="text-[11px] text-[#BEB1B0]">
                    {ui.simplifier.afterSubtitle}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {error ? (
                  <div className="rounded-lg bg-[#251218] border border-rose-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2 text-sm text-rose-200">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void runSimplification(submittedText || documentText)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#E9B5AE] text-[#100D0F] text-xs font-semibold hover:bg-[#D99591] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {ui.common.retry}
                    </button>
                  </div>
                ) : loading ? (
                  <div className="py-16 text-center">
                    <p className="text-base font-semibold text-[#F7F1F0]">
                      {ui.simplifier.loadingTitlePrefix} {language}...
                    </p>
                    <p className="text-sm text-[#BEB1B0] mt-1.5 max-w-sm mx-auto">
                      {ui.simplifier.loadingDesc}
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
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_10px_28px_rgba(8,5,7,0.4)] p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[#F7F1F0] mb-4">
            {ui.simplifier.emptySectionTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-[#BEB1B0]">
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card1Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card1Desc}</p>
            </div>
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card2Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card2Desc}</p>
            </div>
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card3Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card3Desc}</p>
            </div>
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card4Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card4Desc}</p>
            </div>
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card5Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card5Desc}</p>
            </div>
            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
              <p className="font-semibold text-[#D99591] mb-1">{ui.simplifier.card6Title}</p>
              <p className="text-xs leading-relaxed">{ui.simplifier.card6Desc}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
