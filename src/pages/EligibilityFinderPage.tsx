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
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
          {ui.eligibility.title}
        </h1>
        <p className="text-sm sm:text-base text-[#273642] mt-2 leading-relaxed">
          {ui.eligibility.subtitle}
        </p>
      </div>

      {/* Privacy & Authority Notice */}
      <div className="rounded-xl bg-[#D9F0EB]/60 border border-[#168C83]/30 p-4 mb-8 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#12736B] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#0C1B29] leading-relaxed">
          <strong>{ui.eligibility.privacyTitle}</strong> {ui.eligibility.privacyText}
        </div>
      </div>

      {!result ? (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#142B3B]/12 p-6 sm:p-8">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0C1B29] mb-2 tabular-nums">
              <span>
                {ui.eligibility.stepWord} {step} {ui.eligibility.ofWord} {TOTAL_STEPS}:{' '}
                {ui.eligibility.stepTitles[step - 1]}
              </span>
              <span className="text-[#12736B]">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F7F5EF] overflow-hidden border border-[#142B3B]/10">
              <div
                className="h-full bg-[#168C83] transition-all duration-200"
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
                        ? 'bg-[#142B3B] text-white'
                        : isDone
                        ? 'bg-[#D9F0EB] text-[#0C1B29]'
                        : 'bg-[#F7F5EF] text-[#273642]/75'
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
                    className="block text-sm font-semibold text-[#0C1B29] mb-2"
                  >
                    {ui.eligibility.q1Label}
                  </label>
                  <select
                    id="elig-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/18 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
                  >
                    {INDIAN_STATES_AND_UTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <fieldset>
                  <legend className="text-sm font-semibold text-[#0C1B29] mb-2.5">
                    {ui.eligibility.q2Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {AGE_GROUPS.map((group) => {
                      const selected = ageGroup === group;
                      return (
                        <label
                          key={group}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#D9F0EB]/60 border-[#168C83] text-[#0C1B29] font-semibold'
                              : 'bg-[#F7F5EF] border-[#142B3B]/12 text-[#273642] hover:border-[#168C83]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="ageGroup"
                            value={group}
                            checked={selected}
                            onChange={() => setAgeGroup(group)}
                            className="accent-[#168C83] w-4 h-4"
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
                  <legend className="text-sm font-semibold text-[#0C1B29] mb-2.5">
                    {ui.eligibility.q3Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STUDENT_STATUS_OPTIONS.map((opt) => {
                      const selected = studentStatus === opt;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-3 px-4 py-3.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#D9F0EB]/60 border-[#168C83] text-[#0C1B29] font-semibold'
                              : 'bg-[#F7F5EF] border-[#142B3B]/12 text-[#273642] hover:border-[#168C83]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="studentStatus"
                            value={opt}
                            checked={selected}
                            onChange={() => setStudentStatus(opt)}
                            className="accent-[#168C83] w-4 h-4"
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
                    className="block text-sm font-semibold text-[#0C1B29] mb-2"
                  >
                    {ui.eligibility.q4Label}
                  </label>
                  <select
                    id="elig-occupation"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/18 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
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
                  <legend className="text-sm font-semibold text-[#0C1B29] mb-2.5">
                    {ui.eligibility.q5Label}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {INCOME_RANGES.map((range) => {
                      const selected = incomeRange === range;
                      return (
                        <label
                          key={range}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#D9F0EB]/60 border-[#168C83] text-[#0C1B29] font-semibold'
                              : 'bg-[#F7F5EF] border-[#142B3B]/12 text-[#273642] hover:border-[#168C83]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="incomeRange"
                            value={range}
                            checked={selected}
                            onChange={() => setIncomeRange(range)}
                            className="accent-[#168C83] w-4 h-4"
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
                    className="block text-sm font-semibold text-[#0C1B29] mb-1.5"
                  >
                    {ui.eligibility.q6Label}
                  </label>
                  <p className="text-xs text-[#273642]/75 mb-2">{ui.eligibility.q6Hint}</p>
                  <select
                    id="elig-category"
                    value={beneficiaryCategory}
                    onChange={(e) => setBeneficiaryCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/18 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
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
              <div className="rounded-lg bg-red-50 border border-red-200 p-3.5 text-sm text-red-900">
                {error}
              </div>
            )}

            {/* Step Navigation Buttons */}
            <div className="pt-4 border-t border-[#142B3B]/10 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#142B3B]/20 text-sm font-semibold text-[#0C1B29] hover:bg-[#F7F5EF] cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {ui.eligibility.nextStep}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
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
          <div className="bg-white rounded-xl border border-[#142B3B]/12 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#0C1B29]">
                {ui.eligibility.resultsTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#273642] mt-1">
                {ui.eligibility.profileLabel} <strong>{state}</strong> ·{' '}
                {ui.eligibility.ageLabel}{' '}
                <strong>{ui.eligibility.ageGroups[ageGroup] || ageGroup}</strong> ·{' '}
                <strong>
                  {ui.eligibility.studentOptions[studentStatus] || studentStatus}
                </strong>{' '}
                · <strong>{ui.eligibility.occupations[occupation] || occupation}</strong> ·{' '}
                {ui.eligibility.incomeLabel}{' '}
                <strong>
                  {ui.eligibility.incomeRanges[incomeRange] || incomeRange}
                </strong>{' '}
                · {ui.eligibility.categoryLabel}{' '}
                <strong>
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Languages className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                  {translating
                    ? `${ui.eligibility.translatingPrefix} ${language}...`
                    : `${ui.eligibility.translateSummaryPrefix} ${language}`}
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#142B3B]/20 text-xs font-semibold text-[#0C1B29] hover:bg-[#F7F5EF] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {ui.eligibility.editAnswers}
              </button>
            </div>
          </div>

          {/* Optional AI Translation of Deterministic Results */}
          {(translateError || translatedSummary) && (
            <div className="bg-white rounded-xl border border-[#168C83]/40 p-6">
              <h3 className="text-base font-bold text-[#0C1B29] mb-3">
                {ui.eligibility.translatedSummaryTitle} ({language})
              </h3>
              {translateError ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex flex-wrap items-center justify-between gap-3">
                  <span>{translateError}</span>
                  <button
                    type="button"
                    onClick={handleTranslateResults}
                    disabled={translating}
                    className="px-3 py-1.5 rounded-md bg-white border border-red-300 text-xs font-semibold text-red-900 hover:bg-red-100 cursor-pointer disabled:opacity-60"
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
          <div className="rounded-xl bg-[#F0ECE1] border border-[#142B3B]/15 p-4 text-xs sm:text-sm text-[#0C1B29] leading-relaxed">
            <strong>{ui.eligibility.importantNoticeLabel}</strong> {result.disclaimer}
          </div>

          {/* Potentially Relevant Verified Schemes */}
          {result.matched.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#142B3B]/12 p-8 text-center">
              <h3 className="text-lg font-semibold text-[#0C1B29]">
                {ui.eligibility.noMatchTitle}
              </h3>
              <p className="text-sm text-[#273642] mt-2 max-w-lg mx-auto">
                {ui.eligibility.noMatchDesc}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  to="/schemes"
                  className="px-4 py-2 rounded-lg bg-[#142B3B] text-white text-sm font-semibold"
                >
                  {ui.eligibility.exploreAllSchemes}
                </Link>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-lg border border-[#142B3B]/20 text-sm font-semibold text-[#0C1B29] cursor-pointer"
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
                        <h3 className="text-xl font-bold text-[#0C1B29]">
                          {ui.eligibility.relevantSchemesTitle} ({filteredMatches.length})
                        </h3>
                        {typeof result.totalEvaluated === 'number' && (
                          <p className="text-xs text-[#273642]/75 mt-0.5 tabular-nums">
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
                            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                              resultCategoryFilter === cat
                                ? 'bg-[#142B3B] text-white'
                                : 'bg-white border border-[#142B3B]/15 text-[#273642] hover:bg-[#D9F0EB]/60'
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
                          className="bg-white rounded-xl border border-[#142B3B]/12 p-6 space-y-5"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                              <p className="text-xs text-[#273642]/75 mb-1 tabular-nums">
                                <span className="font-semibold text-[#12736B]">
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
                              <h4 className="text-xl font-bold text-[#0C1B29]">{scheme.name}</h4>
                              <p className="text-sm text-[#273642] mt-1.5">
                                {scheme.description}
                              </p>
                            </div>
                          </div>

                          {/* Transparent Condition Breakdown */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#142B3B]/10">
                            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10">
                              <h5 className="text-xs font-semibold text-[#0C1B29] mb-2 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
                                {ui.eligibility.conditionsMatchTitle}
                              </h5>
                              <ul className="list-disc ps-4 space-y-1.5 text-xs text-[#273642] leading-relaxed">
                                {matchedConditions.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#142B3B]/10 space-y-3">
                              <div>
                                <h5 className="text-xs font-semibold text-[#0C1B29] mb-2 flex items-center gap-1.5">
                                  <HelpCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                                  {ui.eligibility.conditionsUnknownTitle}
                                </h5>
                                <ul className="list-disc ps-4 space-y-1.5 text-xs text-[#273642] leading-relaxed">
                                  {unknownConditions.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>

                              {notSatisfiedConditions.length > 0 && (
                                <div className="pt-2 border-t border-[#142B3B]/10">
                                  <h5 className="text-xs font-semibold text-amber-900 mb-1.5 flex items-center gap-1.5">
                                    <AlertCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                                    {ui.eligibility.conditionsNotSatisfiedTitle}
                                  </h5>
                                  <ul className="list-disc ps-4 space-y-1 text-xs text-amber-950 leading-relaxed">
                                    {notSatisfiedConditions.map((item, idx) => (
                                      <li key={idx}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Required Documents */}
                          <div className="pt-4 border-t border-[#142B3B]/10">
                            <h5 className="text-xs font-semibold text-[#0C1B29] mb-2 flex items-center gap-1.5">
                              <FileCheck2 className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
                              {ui.eligibility.requiredDocsTitle}
                            </h5>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 list-disc ps-5 text-xs text-[#273642]">
                              {scheme.required_documents.map((doc, idx) => (
                                <li key={idx}>{doc}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Official Links & Scheme Details Button */}
                          <div className="pt-4 border-t border-[#142B3B]/10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <Link
                                to={`/schemes/${scheme.slug}`}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                {ui.eligibility.viewSchemeDetails}
                                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                              </Link>
                              <SafeExternalLink
                                href={scheme.official_application_url}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                {ui.eligibility.officialAppLink}
                                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              </SafeExternalLink>
                            </div>

                            <SafeExternalLink
                              href={scheme.official_source_url}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#12736B] hover:underline"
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
                          className="px-6 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold cursor-pointer"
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
            <div className="bg-white rounded-xl border border-[#142B3B]/12 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowNotMatched((prev) => !prev)}
                className="w-full px-6 py-4 flex items-center justify-between text-start text-sm font-semibold text-[#0C1B29] hover:bg-[#F7F5EF] transition-colors cursor-pointer"
              >
                <span>
                  {ui.eligibility.otherNotMatchedTitle} ({result.notMatched.length})
                </span>
                {showNotMatched ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {showNotMatched && (
                <div className="px-6 pb-6 pt-2 border-t border-[#142B3B]/10 space-y-3">
                  {result.notMatched.map((item) => (
                    <div
                      key={item.slug}
                      className="rounded-lg bg-[#F7F5EF] p-3.5 border border-[#142B3B]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0C1B29]">{item.name}</p>
                        <p className="text-xs text-[#273642] mt-0.5">
                          {item.reasons.join(' ')}
                        </p>
                      </div>
                      <Link
                        to={`/schemes/${item.slug}`}
                        className="text-xs font-semibold text-[#12736B] hover:underline whitespace-nowrap shrink-0"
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
