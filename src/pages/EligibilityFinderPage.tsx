import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Languages,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import SafeExternalLink from '../components/SafeExternalLink';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { runRuleBasedEligibilityCheck, translateSchemeText } from '../services/api';
import type { RuleBasedEligibilityResponse, StructuredAIResponse } from '../types/scheme';
import {
  AGE_GROUPS,
  BENEFICIARY_CATEGORIES,
  INCOME_RANGES,
  INDIAN_STATES_AND_UTS,
  OCCUPATIONS,
  STUDENT_STATUS_OPTIONS,
} from '../utils/constants';

const TOTAL_STEPS = 3;

export default function EligibilityFinderPage() {
  const { language, ui } = useLanguage();
  const [step, setStep] = useState(1);

  const [state, setState] = useState('Maharashtra');
  const [ageGroup, setAgeGroup] = useState(AGE_GROUPS[1]);
  const [studentStatus, setStudentStatus] = useState(STUDENT_STATUS_OPTIONS[0]);
  const [occupation, setOccupation] = useState(OCCUPATIONS[0]);
  const [incomeRange, setIncomeRange] = useState(INCOME_RANGES[0]);
  const [beneficiaryCategory, setBeneficiaryCategory] = useState(
    BENEFICIARY_CATEGORIES[0]
  );

  const [result, setResult] = useState<RuleBasedEligibilityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showNotMatched, setShowNotMatched] = useState(false);
  const [resultCategoryFilter, setResultCategoryFilter] = useState('All');
  const [visibleMatchesCount, setVisibleMatchesCount] = useState(12);

  const [translatedSummary, setTranslatedSummary] =
    useState<StructuredAIResponse | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      setStep((s) => Math.min(TOTAL_STEPS, s + 1));
      return;
    }

    setLoading(true);
    setError('');
    setTranslatedSummary(null);
    setTranslateError('');
    setResultCategoryFilter('All');
    setVisibleMatchesCount(12);

    try {
      const data = await runRuleBasedEligibilityCheck({
        ageGroup,
        state,
        occupation,
        studentStatus,
        incomeRange,
        beneficiaryCategory,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to evaluate eligibility rules right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleTranslateResults() {
    if (!result) return;
    setTranslating(true);
    setTranslateError('');
    try {
      const topMatches = result.matched.slice(0, 12);
      const summaryLines = topMatches
        .map(
          (item) =>
            `${item.scheme.name}: Matched: ${item.matchedConditions.join(' ')} Unknown/Check: ${item.unknownConditions.join(' ')}`
        )
        .join('\n\n');

      const content =
        summaryLines ||
        'No verified schemes matched all selected criteria. Check myScheme.gov.in for additional state schemes.';

      const translated = await translateSchemeText({
        title: 'Rule-Based Eligibility Comparison',
        content: `${content}\n\nDisclaimer: ${result.disclaimer}`,
        language,
        officialUrls: topMatches.map((m) => m.scheme.official_source_url),
      });
      setTranslatedSummary(translated);
    } catch (err) {
      setTranslateError(
        err instanceof Error ? err.message : 'Unable to translate results right now.'
      );
    } finally {
      setTranslating(false);
    }
  }

  function handleReset() {
    setResult(null);
    setStep(1);
    setError('');
    setTranslatedSummary(null);
    setTranslateError('');
    setShowNotMatched(false);
    setResultCategoryFilter('All');
    setVisibleMatchesCount(12);
  }

  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="max-w-[1150px] mx-auto px-4 sm:px-6 py-10">
      <div className="max-w-3xl mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F7F1F0] tracking-tight">
          {ui.eligibility.title}
        </h1>
        <p className="text-sm sm:text-base text-[#BEB1B0] mt-2 leading-relaxed">
          {ui.eligibility.subtitle}
        </p>
      </div>

      {/* Privacy & Authority Notice */}
      <div className="rounded-xl bg-[#191416] border border-[#D99591]/35 p-4 mb-8 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#D99591] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#BEB1B0] leading-relaxed">
          <strong className="text-[#F7F1F0]">{ui.eligibility.privacyTitle}</strong>{' '}
          {ui.eligibility.privacyText}
        </div>
      </div>

      {!result ? (
        <div className="max-w-2xl mx-auto bg-[#21191C]/90 backdrop-blur-sm rounded-2xl border border-[#3A292D] shadow-[0_14px_36px_rgba(8,5,7,0.48)] p-6 sm:p-8">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between text-xs font-semibold text-[#F7F1F0] mb-2 tabular-nums">
              <span>
                {ui.eligibility.stepWord} {step} {ui.eligibility.ofWord} {TOTAL_STEPS}:{' '}
                {ui.eligibility.stepTitles[step - 1]}
              </span>
              <span className="text-[#D99591]">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#191416] overflow-hidden border border-[#3A292D]">
              <div
                className="h-full bg-gradient-to-r from-[#A87575] to-[#E9B5AE] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3">
              {ui.eligibility.stepTitles.map((title, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === step;
                const isDone = stepNum < step;
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() => setStep(stepNum)}
                    className={`text-start px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E9B5AE] text-[#100D0F] font-semibold shadow-[0_0_12px_rgba(217,149,145,0.2)]'
                        : isDone
                        ? 'bg-[#352126] text-[#E9B5AE] border border-[#D99591]/40'
                        : 'bg-[#191416] text-[#BEB1B0]/80 border border-[#3A292D]'
                    }`}
                  >
                    <span className="tabular-nums">0{stepNum}.</span> {title}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: State & Age Group */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="elig-state"
                    className="block text-sm font-semibold text-[#F7F1F0] mb-2"
                  >
                    {ui.eligibility.q1Label}
                  </label>
                  <select
                    id="elig-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#191416] border border-[#3A292D] text-sm text-[#F7F1F0] focus:bg-[#21191C] focus:border-[#D99591] focus:outline-none"
                  >
                    {INDIAN_STATES_AND_UTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <fieldset>
                  <legend className="text-sm font-semibold text-[#F7F1F0] mb-2.5">
                    {ui.eligibility.q2Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {AGE_GROUPS.map((group) => {
                      const selected = ageGroup === group;
                      return (
                        <label
                          key={group}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm cursor-pointer transition-all ${
                            selected
                              ? 'bg-[#352126]/75 border-[#D99591] text-[#F7F1F0] font-semibold shadow-[0_0_16px_rgba(217,149,145,0.12)]'
                              : 'bg-[#191416] border-[#3A292D] text-[#BEB1B0] hover:border-[#D99591]/55 hover:text-[#F7F1F0]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="ageGroup"
                            value={group}
                            checked={selected}
                            onChange={() => setAgeGroup(group)}
                            className="accent-[#D99591] w-4 h-4"
                          />
                          <span>
                            {ui.eligibility.ageGroups[group] || group}{' '}
                            {ui.eligibility.yearsSuffix}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {/* Step 2: Student Status & Occupation */}
            {step === 2 && (
              <div className="space-y-6">
                <fieldset>
                  <legend className="text-sm font-semibold text-[#F7F1F0] mb-2.5">
                    {ui.eligibility.q3Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STUDENT_STATUS_OPTIONS.map((opt) => {
                      const selected = studentStatus === opt;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-3 px-4 py-3.5 rounded-lg border text-sm cursor-pointer transition-all ${
                            selected
                              ? 'bg-[#352126]/75 border-[#D99591] text-[#F7F1F0] font-semibold shadow-[0_0_16px_rgba(217,149,145,0.12)]'
                              : 'bg-[#191416] border-[#3A292D] text-[#BEB1B0] hover:border-[#D99591]/55 hover:text-[#F7F1F0]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="studentStatus"
                            value={opt}
                            checked={selected}
                            onChange={() => setStudentStatus(opt)}
                            className="accent-[#D99591] w-4 h-4"
                          />
                          <span>{ui.eligibility.studentOptions[opt] || opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="elig-occupation"
                    className="block text-sm font-semibold text-[#F7F1F0] mb-2"
                  >
                    {ui.eligibility.q4Label}
                  </label>
                  <select
                    id="elig-occupation"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#191416] border border-[#3A292D] text-sm text-[#F7F1F0] focus:bg-[#21191C] focus:border-[#D99591] focus:outline-none"
                  >
                    {OCCUPATIONS.map((item) => (
                      <option key={item} value={item}>
                        {ui.eligibility.occupations[item] || item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 3: Annual Family Income & Voluntary Category */}
            {step === 3 && (
              <div className="space-y-6">
                <fieldset>
                  <legend className="text-sm font-semibold text-[#F7F1F0] mb-2.5">
                    {ui.eligibility.q5Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {INCOME_RANGES.map((range) => {
                      const selected = incomeRange === range;
                      return (
                        <label
                          key={range}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm cursor-pointer transition-all ${
                            selected
                              ? 'bg-[#352126]/75 border-[#D99591] text-[#F7F1F0] font-semibold shadow-[0_0_16px_rgba(217,149,145,0.12)]'
                              : 'bg-[#191416] border-[#3A292D] text-[#BEB1B0] hover:border-[#D99591]/55 hover:text-[#F7F1F0]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="incomeRange"
                            value={range}
                            checked={selected}
                            onChange={() => setIncomeRange(range)}
                            className="accent-[#D99591] w-4 h-4"
                          />
                          <span>{ui.eligibility.incomeRanges[range] || range}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="elig-category"
                    className="block text-sm font-semibold text-[#F7F1F0] mb-1.5"
                  >
                    {ui.eligibility.q6Label}
                  </label>
                  <p className="text-xs text-[#BEB1B0]/85 mb-2">{ui.eligibility.q6Hint}</p>
                  <select
                    id="elig-category"
                    value={beneficiaryCategory}
                    onChange={(e) => setBeneficiaryCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#191416] border border-[#3A292D] text-sm text-[#F7F1F0] focus:bg-[#21191C] focus:border-[#D99591] focus:outline-none"
                  >
                    {BENEFICIARY_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {ui.eligibility.beneficiaryCategories[item] || item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-[#251218] border border-rose-400/40 p-3.5 text-sm text-rose-200">
                {error}
              </div>
            )}

            {/* Step Navigation Buttons */}
            <div className="pt-4 border-t border-[#3A292D] flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#191416] border border-[#3A292D] text-sm font-semibold text-[#F7F1F0] hover:border-[#D99591]/60 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  {ui.common.back}
                </button>
              ) : (
                <span />
              )}

              {step < TOTAL_STEPS ? (
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] transition-colors cursor-pointer"
                >
                  {ui.eligibility.nextStep}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] disabled:opacity-60 text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] transition-colors cursor-pointer"
                >
                  {loading ? ui.eligibility.comparingBtn : ui.eligibility.compareBtn}
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        /* Results Screen */
        <div className="space-y-8">
          {/* Summary Header + Controls */}
          <div className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_10px_28px_rgba(8,5,7,0.42)] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#F7F1F0]">
                {ui.eligibility.resultsTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#BEB1B0] mt-1">
                {ui.eligibility.profileLabel} <strong className="text-[#F7F1F0]">{state}</strong> ·{' '}
                {ui.eligibility.ageLabel}{' '}
                <strong className="text-[#F7F1F0]">
                  {ui.eligibility.ageGroups[ageGroup] || ageGroup}
                </strong>{' '}
                ·{' '}
                <strong className="text-[#F7F1F0]">
                  {ui.eligibility.studentOptions[studentStatus] || studentStatus}
                </strong>{' '}
                ·{' '}
                <strong className="text-[#F7F1F0]">
                  {ui.eligibility.occupations[occupation] || occupation}
                </strong>{' '}
                · {ui.eligibility.incomeLabel}{' '}
                <strong className="text-[#F7F1F0]">
                  {ui.eligibility.incomeRanges[incomeRange] || incomeRange}
                </strong>{' '}
                · {ui.eligibility.categoryLabel}{' '}
                <strong className="text-[#F7F1F0]">
                  {ui.eligibility.beneficiaryCategories[beneficiaryCategory] ||
                    beneficiaryCategory}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {language !== 'English' && (
                <button
                  type="button"
                  onClick={handleTranslateResults}
                  disabled={translating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                  {translating
                    ? `${ui.eligibility.translatingPrefix} ${language}...`
                    : `${ui.eligibility.translateSummaryPrefix} ${language}`}
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#191416] border border-[#3A292D] text-xs font-semibold text-[#F7F1F0] hover:border-[#D99591]/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#D99591]" aria-hidden="true" />
                {ui.eligibility.editAnswers}
              </button>
            </div>
          </div>

          {/* Optional AI Translation of Deterministic Results */}
          {(translateError || translatedSummary) && (
            <div className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#D99591]/45 shadow-[0_12px_32px_rgba(168,117,117,0.18)] p-6">
              <h3 className="text-base font-bold text-[#F7F1F0] mb-3">
                {ui.eligibility.translatedSummaryTitle} ({language})
              </h3>
              {translateError ? (
                <div className="rounded-lg bg-[#251218] border border-rose-400/40 p-4 text-sm text-rose-200 flex flex-wrap items-center justify-between gap-3">
                  <span>{translateError}</span>
                  <button
                    type="button"
                    onClick={handleTranslateResults}
                    disabled={translating}
                    className="px-3 py-1.5 rounded-md bg-[#191416] border border-rose-300/40 text-xs font-semibold text-rose-100 hover:bg-rose-950/60 cursor-pointer disabled:opacity-60"
                  >
                    {ui.eligibility.retryTranslation}
                  </button>
                </div>
              ) : translatedSummary ? (
                <StructuredAiPanel data={translatedSummary} />
              ) : null}
            </div>
          )}

          {/* Authority Disclaimer */}
          <div className="rounded-xl bg-[#191416] border border-[#3A292D] p-4 text-xs sm:text-sm text-[#BEB1B0] leading-relaxed">
            <strong className="text-[#F7F1F0]">{ui.eligibility.importantNoticeLabel}</strong>{' '}
            {result.disclaimer}
          </div>

          {/* Potentially Relevant Verified Schemes */}
          {result.matched.length === 0 ? (
            <div className="bg-[#21191C]/90 rounded-xl border border-[#3A292D] p-8 text-center">
              <h3 className="text-lg font-semibold text-[#F7F1F0]">
                {ui.eligibility.noMatchTitle}
              </h3>
              <p className="text-sm text-[#BEB1B0] mt-2 max-w-lg mx-auto">
                {ui.eligibility.noMatchDesc}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  to="/schemes"
                  className="px-4 py-2 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold"
                >
                  {ui.eligibility.exploreAllSchemes}
                </Link>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-lg bg-[#191416] border border-[#3A292D] text-sm font-semibold text-[#F7F1F0] hover:border-[#D99591]/60 cursor-pointer"
                >
                  {ui.eligibility.changeAnswers}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {(() => {
                const matchedCategories = Array.from(
                  new Set(result.matched.map((m) => m.scheme.category))
                );
                const filteredMatches =
                  resultCategoryFilter === 'All'
                    ? result.matched
                    : result.matched.filter(
                        (m) => m.scheme.category === resultCategoryFilter
                      );
                const visibleMatches = filteredMatches.slice(0, visibleMatchesCount);

                return (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-[#F7F1F0]">
                          {ui.eligibility.relevantSchemesTitle} ({filteredMatches.length})
                        </h3>
                        {typeof result.totalEvaluated === 'number' && (
                          <p className="text-xs text-[#BEB1B0]/85 mt-0.5 tabular-nums">
                            Evaluated across {result.totalEvaluated} active verified Central, State &amp; UT schemes
                          </p>
                        )}
                      </div>
                    </div>

                    {matchedCategories.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['All', ...matchedCategories] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setResultCategoryFilter(cat);
                              setVisibleMatchesCount(12);
                            }}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors tabular-nums ${
                              resultCategoryFilter === cat
                                ? 'bg-[#E9B5AE] text-[#100D0F] font-semibold shadow-[0_0_12px_rgba(217,149,145,0.2)]'
                                : 'bg-[#191416] border border-[#3A292D] text-[#BEB1B0] hover:bg-[#352126]/65 hover:text-[#F7F1F0]'
                            }`}
                          >
                            {cat === 'All'
                              ? `${ui.categories.All} (${result.matched.length})`
                              : `${ui.categories[cat as keyof typeof ui.categories] || cat} (${result.matched.filter((m) => m.scheme.category === cat).length})`}
                          </button>
                        ))}
                      </div>
                    )}

                    {visibleMatches.map(
                      ({
                        scheme,
                        matchedConditions,
                        unknownConditions,
                        notSatisfiedConditions,
                      }) => (
                        <article
                          key={scheme.id}
                          className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_10px_28px_rgba(8,5,7,0.42)] p-6 space-y-5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                              <p className="text-xs text-[#BEB1B0] mb-1 tabular-nums">
                                <span className="font-semibold text-[#D99591]">
                                  {ui.categories[scheme.category as keyof typeof ui.categories] ||
                                    scheme.category}
                                </span>{' '}
                                <span aria-hidden="true">·</span>{' '}
                                <span>
                                  {scheme.government_level === 'Central'
                                    ? ui.common.centralGovernment
                                    : scheme.government_level === 'UT'
                                    ? `${ui.common.utGovernment} (${scheme.state})`
                                    : `${ui.common.stateGovernment} (${scheme.state})`}
                                </span>{' '}
                                <span aria-hidden="true">·</span>{' '}
                                <span>
                                  {ui.common.verified} {scheme.last_verified_at}
                                </span>
                              </p>
                              <h4 className="text-xl font-bold text-[#F7F1F0]">{scheme.name}</h4>
                              <p className="text-sm text-[#BEB1B0] mt-1.5">
                                {scheme.description}
                              </p>
                            </div>
                          </div>

                          {/* Transparent Condition Breakdown */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#3A292D]">
                            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D]">
                              <h5 className="text-xs font-semibold text-[#F7F1F0] mb-2 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
                                {ui.eligibility.conditionsMatchTitle}
                              </h5>
                              <ul className="list-disc ps-4 space-y-1.5 text-xs text-[#BEB1B0] leading-relaxed">
                                {matchedConditions.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-lg bg-[#191416] p-4 border border-[#3A292D] space-y-3">
                              <div>
                                <h5 className="text-xs font-semibold text-[#F7F1F0] mb-2 flex items-center gap-1.5">
                                  <HelpCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
                                  {ui.eligibility.conditionsUnknownTitle}
                                </h5>
                                <ul className="list-disc ps-4 space-y-1.5 text-xs text-[#BEB1B0] leading-relaxed">
                                  {unknownConditions.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>

                              {notSatisfiedConditions.length > 0 && (
                                <div className="pt-2 border-t border-[#3A292D]">
                                  <h5 className="text-xs font-semibold text-amber-300 mb-1.5 flex items-center gap-1.5">
                                    <AlertCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
                                    {ui.eligibility.conditionsNotSatisfiedTitle}
                                  </h5>
                                  <ul className="list-disc ps-4 space-y-1 text-xs text-amber-200 leading-relaxed">
                                    {notSatisfiedConditions.map((item, idx) => (
                                      <li key={idx}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Required Documents */}
                          <div className="pt-4 border-t border-[#3A292D]">
                            <h5 className="text-xs font-semibold text-[#F7F1F0] mb-2 flex items-center gap-1.5">
                              <FileCheck2 className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
                              {ui.eligibility.requiredDocsTitle}
                            </h5>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 list-disc ps-5 text-xs text-[#BEB1B0]">
                              {scheme.required_documents.map((doc, idx) => (
                                <li key={idx}>{doc}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Official Links & Scheme Details Button */}
                          <div className="pt-4 border-t border-[#3A292D] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <Link
                                to={`/schemes/${scheme.slug}`}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                {ui.eligibility.viewSchemeDetails}
                                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                              </Link>
                              <SafeExternalLink
                                href={scheme.official_application_url}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#352126] hover:bg-[#462b32] border border-[#D99591]/40 text-[#F7F1F0] text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                {ui.eligibility.officialAppLink}
                                <ExternalLink className="w-3.5 h-3.5 text-[#D99591]" aria-hidden="true" />
                              </SafeExternalLink>
                            </div>

                            <SafeExternalLink
                              href={scheme.official_source_url}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#D99591] hover:text-[#E9B5AE] hover:underline"
                            >
                              {ui.eligibility.officialSourceUrl}
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </SafeExternalLink>
                          </div>
                        </article>
                      )
                    )}

                    {filteredMatches.length > visibleMatchesCount && (
                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={() => setVisibleMatchesCount((n) => n + 12)}
                          className="px-6 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] cursor-pointer transition-colors"
                        >
                          Show More Matches ({filteredMatches.length - visibleMatchesCount} remaining)
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* Expandable Other Schemes Not Satisfied */}
          {result.notMatched.length > 0 && (
            <div className="bg-[#21191C]/90 rounded-xl border border-[#3A292D] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowNotMatched((prev) => !prev)}
                className="w-full px-6 py-4 flex items-center justify-between text-start text-sm font-semibold text-[#F7F1F0] hover:bg-[#191416] transition-colors cursor-pointer"
              >
                <span>
                  {ui.eligibility.otherNotMatchedTitle} ({result.notMatched.length})
                </span>
                {showNotMatched ? (
                  <ChevronUp className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
                )}
              </button>

              {showNotMatched && (
                <div className="px-6 pb-6 pt-3 border-t border-[#3A292D] space-y-3">
                  {result.notMatched.map((item) => (
                    <div
                      key={item.slug}
                      className="rounded-lg bg-[#191416] p-3.5 border border-[#3A292D] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F7F1F0]">{item.name}</p>
                        <p className="text-xs text-[#BEB1B0] mt-0.5">
                          {item.reasons.join(' ')}
                        </p>
                      </div>
                      <Link
                        to={`/schemes/${item.slug}`}
                        className="text-xs font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline whitespace-nowrap shrink-0"
                      >
                        {ui.common.viewDetails} →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
