import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  ExternalLink,
  Languages,
  RotateCcw,
  Square,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SafeExternalLink from '../components/SafeExternalLink';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { explainScheme, fetchSchemeBySlug } from '../services/api';
import type { SchemeRecord, StructuredAIResponse } from '../types/scheme';

function hasText(value?: string | null): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasItems(list?: string[] | null): list is string[] {
  return Array.isArray(list) && list.some((item) => hasText(item));
}

function hasValidHttpUrl(url?: string | null): url is string {
  if (!hasText(url)) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getChecklistStorageKey(slug: string): string {
  return `schemesaathi_doc_checklist_${slug}`;
}

function loadSavedChecklist(slug: string): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(getChecklistStorageKey(slug));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const clean: Record<string, boolean> = {};
      for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof val === 'boolean') {
          clean[key] = val;
        }
      }
      return clean;
    }
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return {};
}

function saveChecklist(slug: string, state: Record<string, boolean>) {
  try {
    window.localStorage.setItem(getChecklistStorageKey(slug), JSON.stringify(state));
  } catch {
    // Ignore storage write errors in restricted contexts
  }
}

export default function SchemeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language, ui } = useLanguage();

  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const [aiExplanation, setAiExplanation] =
    useState<StructuredAIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const unverifiedText = ui.common.infoNotVerified;

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError('');
    setAiExplanation(null);
    setAiError('');
    setCheckedDocs(loadSavedChecklist(slug));

    fetchSchemeBySlug(slug)
      .then((record) => {
        if (active) {
          setScheme(record);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : ui.schemeDetail.notFoundDesc);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  async function handleExplainInLanguage() {
    if (!scheme || scheme.verification_status !== 'verified') return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await explainScheme({
        slug: scheme.slug,
        language,
      });
      setAiExplanation(res);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to generate explanation.'
      );
    } finally {
      setAiLoading(false);
    }
  }

  function handleToggleDocument(docName: string) {
    if (!scheme) return;
    setCheckedDocs((prev) => {
      const next = { ...prev, [docName]: !prev[docName] };
      saveChecklist(scheme.slug, next);
      return next;
    });
  }

  function handleResetChecklist() {
    if (!scheme) return;
    setCheckedDocs({});
    saveChecklist(scheme.slug, {});
  }

  if (loading) {
    return (
      <div className="max-w-[1050px] mx-auto px-4 sm:px-6 py-12">
        <div className="h-72 rounded-xl bg-[#21191C] border border-[#3A292D] animate-pulse" />
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="max-w-[1050px] mx-auto px-4 sm:px-6 py-12">
        <div className="bg-[#21191C]/90 rounded-xl border border-[#3A292D] p-8 text-center">
          <h1 className="text-xl font-bold text-[#F7F1F0]">
            {ui.schemeDetail.notFoundTitle}
          </h1>
          <p className="text-sm text-[#BEB1B0] mt-2">
            {error || ui.schemeDetail.notFoundDesc}
          </p>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            {ui.common.backToSchemes}
          </Link>
        </div>
      </div>
    );
  }

  const isVerified = scheme.verification_status === 'verified';
  const schemeStatus = scheme.scheme_status || 'active';
  const isInactive = schemeStatus !== 'active';

  const verifiedCategory =
    isVerified && hasText(scheme.category)
      ? ui.categories[scheme.category as keyof typeof ui.categories] || scheme.category
      : unverifiedText;
  const verifiedMinistry =
    isVerified && hasText(scheme.ministry_or_department)
      ? scheme.ministry_or_department
      : unverifiedText;
  const verifiedDate =
    isVerified && hasText(scheme.last_verified_at)
      ? scheme.last_verified_at
      : unverifiedText;
  const verifiedOverview =
    isVerified && hasText(scheme.description) ? scheme.description : unverifiedText;
  const verifiedPurpose =
    isVerified && hasText(scheme.purpose) ? scheme.purpose : unverifiedText;
  const verifiedTargetAudience =
    isVerified && hasText(scheme.target_audience)
      ? scheme.target_audience
      : unverifiedText;
  const verifiedState =
    isVerified && hasText(scheme.state) ? scheme.state : unverifiedText;
  const verifiedLanguages =
    isVerified && hasItems(scheme.available_languages)
      ? scheme.available_languages.filter(hasText).join(', ')
      : unverifiedText;
  const unavailableFieldsList =
    isVerified && hasItems(scheme.unavailable_fields)
      ? scheme.unavailable_fields.filter(hasText)
      : null;

  const verifiedBenefits =
    isVerified && hasItems(scheme.benefits)
      ? scheme.benefits.filter(hasText)
      : null;
  const verifiedEligibility =
    isVerified && hasItems(scheme.eligibility)
      ? scheme.eligibility.filter(hasText)
      : null;
  const verifiedDocuments =
    isVerified && hasItems(scheme.required_documents)
      ? scheme.required_documents.filter(hasText)
      : null;
  const verifiedSteps =
    isVerified && hasItems(scheme.application_steps)
      ? scheme.application_steps.filter(hasText)
      : null;

  const verifiedAppUrl =
    isVerified && hasValidHttpUrl(scheme.official_application_url)
      ? scheme.official_application_url
      : null;
  const verifiedSourceUrl =
    isVerified && hasValidHttpUrl(scheme.official_source_url)
      ? scheme.official_source_url
      : null;
  const officialVisitUrl = verifiedAppUrl || verifiedSourceUrl;

  const totalDocs = verifiedDocuments ? verifiedDocuments.length : 0;
  const completedDocs = verifiedDocuments
    ? verifiedDocuments.filter((doc) => Boolean(checkedDocs[doc])).length
    : 0;
  const checklistPercent =
    totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  return (
    <div className="max-w-[1050px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Breadcrumb Navigation */}
      <div>
        <Link
          to="/schemes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D99591] hover:text-[#E9B5AE] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          {ui.common.backToSchemes}
        </Link>
      </div>

      {/* Scheme Header & Overview Card */}
      <article className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_12px_32px_rgba(8,5,7,0.45)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#BEB1B0] mb-3">
          <span className="font-semibold text-[#D99591]">{verifiedCategory}</span>
          <span aria-hidden="true">·</span>
          <span>
            {isVerified
              ? scheme.government_level === 'Central'
                ? ui.common.centralGovernment
                : scheme.government_level === 'UT'
                ? `${ui.common.utGovernment} (${verifiedState})`
                : `${ui.common.stateGovernment} (${verifiedState})`
              : unverifiedText}
          </span>
          <span aria-hidden="true">·</span>
          <span>{verifiedMinistry}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#F7F1F0] tabular-nums">
            {isVerified && verifiedDate !== unverifiedText && !scheme.needs_reverification ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D99591]" aria-hidden="true" />
                {ui.common.verified} {verifiedDate}
              </>
            ) : isVerified && scheme.needs_reverification ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span className="text-amber-200">
                  {ui.common.needsReverification} ({verifiedDate})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                {unverifiedText}
              </>
            )}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#F7F1F0] tracking-tight mb-4">
          {scheme.name}
        </h1>

        {isInactive && (
          <div className="rounded-lg bg-[#221B14] border border-amber-400/35 px-4 py-3 text-xs sm:text-sm text-amber-200 mb-5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-amber-300">
                {schemeStatus === 'discontinued'
                  ? ui.common.statusDiscontinued
                  : schemeStatus === 'expired'
                  ? ui.common.statusExpired
                  : ui.common.statusClosed}
                :
              </strong>{' '}
              {scheme.status_note || ui.schemeDetail.inactiveSchemeFallback}
            </span>
          </div>
        )}

        {isVerified && scheme.needs_reverification && (
          <div className="rounded-lg bg-[#221B14] border border-amber-400/35 px-4 py-3 text-xs sm:text-sm text-amber-200 mb-5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-amber-300">{ui.schemeDetail.reverificationFlag}</strong>{' '}
              {scheme.reverification_reason || ui.schemeDetail.reverificationFallback}
            </span>
          </div>
        )}

        {!isVerified && (
          <div className="rounded-lg bg-[#221B14] border border-amber-400/35 px-4 py-3 text-xs sm:text-sm text-amber-200 mb-5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{ui.schemeDetail.unverifiedWarning}</span>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#D99591] mb-1.5">
            {ui.schemeDetail.schemeOverview}
          </h2>
          <p className="text-base text-[#BEB1B0] leading-relaxed">{verifiedOverview}</p>
        </div>

        {unavailableFieldsList && (
          <div className="rounded-lg bg-[#191416] border border-[#3A292D] px-4 py-3 text-xs text-[#BEB1B0] mb-5">
            <strong className="text-[#F7F1F0]">{ui.schemeDetail.unavailableDetailsLabel}</strong>{' '}
            {unavailableFieldsList.join('; ')}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-5 border-t border-[#3A292D] space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {officialVisitUrl ? (
              <SafeExternalLink
                href={officialVisitUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_6px_18px_rgba(217,149,145,0.2)] transition-colors whitespace-nowrap"
              >
                {ui.schemeDetail.visitOfficialWebsite}
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </SafeExternalLink>
            ) : (
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#191416] border border-[#3A292D] text-[#BEB1B0] text-sm font-semibold">
                {ui.schemeDetail.officialWebsitePrefix} {unverifiedText}
              </span>
            )}

            <Link
              to="/eligibility"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#352126] hover:bg-[#462b32] border border-[#D99591]/40 text-[#F7F1F0] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
              {ui.schemeDetail.findEligibility}
            </Link>

            <button
              type="button"
              onClick={handleExplainInLanguage}
              disabled={aiLoading || !isVerified}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#191416] hover:bg-[#352126]/65 border border-[#3A292D] hover:border-[#D99591]/55 text-[#F7F1F0] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Languages className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
              {aiLoading
                ? `${ui.schemeDetail.translatingPrefix} ${language}...`
                : `${ui.schemeDetail.explainSimplyPrefix} ${language}`}
            </button>

            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#3A292D] text-[#BEB1B0] hover:bg-[#191416] hover:text-[#F7F1F0] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              {ui.common.backToSchemes}
            </Link>
          </div>

          <p className="text-xs text-[#BEB1B0]/80">{ui.schemeDetail.nonProcessingNotice}</p>
        </div>
      </article>

      {/* Optional Dynamic AI Translation / Simplification Panel */}
      {(aiLoading || aiError || aiExplanation) && (
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#D99591]/45 shadow-[0_12px_32px_rgba(168,117,117,0.18)] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#F7F1F0] mb-4">
            {ui.schemeDetail.aiPanelHeadingPrefix} ({language})
          </h2>
          {aiLoading ? (
            <p className="text-sm text-[#BEB1B0]">
              {ui.schemeDetail.aiGeneratingPrefix} ({language})...
            </p>
          ) : aiError ? (
            <div className="rounded-lg bg-[#251218] border border-rose-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-rose-200">{aiError}</p>
              <button
                type="button"
                onClick={handleExplainInLanguage}
                className="px-3.5 py-1.5 rounded-lg bg-[#E9B5AE] text-[#100D0F] text-xs font-semibold hover:bg-[#D99591] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {ui.schemeDetail.retryTranslation}
              </button>
            </div>
          ) : aiExplanation ? (
            <StructuredAiPanel data={aiExplanation} />
          ) : null}
        </section>
      )}

      {/* Structured Official Record Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Purpose */}
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_8px_24px_rgba(8,5,7,0.4)] p-6">
          <h2 className="text-lg font-semibold text-[#F7F1F0] mb-3">
            {ui.schemeDetail.purposeTitle}
          </h2>
          <p className="text-sm text-[#BEB1B0] leading-relaxed mb-4">
            {verifiedPurpose}
          </p>
          <div className="pt-4 border-t border-[#3A292D] text-xs space-y-1.5">
            <p>
              <strong className="text-[#F7F1F0]">{ui.schemeDetail.targetAudienceLabel}</strong>{' '}
              <span className="text-[#BEB1B0]">{verifiedTargetAudience}</span>
            </p>
            <p>
              <strong className="text-[#F7F1F0]">{ui.schemeDetail.coverageAreaLabel}</strong>{' '}
              <span className="text-[#BEB1B0]">{verifiedState}</span>
            </p>
            <p>
              <strong className="text-[#F7F1F0]">{ui.schemeDetail.availableLanguagesLabel}</strong>{' '}
              <span className="text-[#BEB1B0]">{verifiedLanguages}</span>
            </p>
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_8px_24px_rgba(8,5,7,0.4)] p-6">
          <h2 className="text-lg font-semibold text-[#F7F1F0] mb-3">
            {ui.schemeDetail.benefitsTitle}
          </h2>
          {verifiedBenefits ? (
            <ul className="list-disc ps-5 space-y-2 text-sm text-[#BEB1B0] leading-relaxed">
              {verifiedBenefits.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#BEB1B0] italic">{unverifiedText}</p>
          )}
        </section>

        {/* Eligibility */}
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_8px_24px_rgba(8,5,7,0.4)] p-6">
          <h2 className="text-lg font-semibold text-[#F7F1F0] mb-3">
            {ui.schemeDetail.eligibilityTitle}
          </h2>
          {verifiedEligibility ? (
            <ul className="list-disc ps-5 space-y-2 text-sm text-[#BEB1B0] leading-relaxed">
              {verifiedEligibility.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#BEB1B0] italic">{unverifiedText}</p>
          )}
        </section>

        {/* Required Documents & Interactive Checklist */}
        <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_8px_24px_rgba(8,5,7,0.4)] p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-semibold text-[#F7F1F0]">
                {ui.schemeDetail.documentsTitle}
              </h2>
              {verifiedDocuments && completedDocs > 0 && (
                <button
                  type="button"
                  onClick={handleResetChecklist}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  {ui.common.reset}
                </button>
              )}
            </div>

            {verifiedDocuments ? (
              <>
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs text-[#BEB1B0] mb-1.5 tabular-nums">
                    <span>{ui.schemeDetail.documentsSubtitle}</span>
                    <span className="font-semibold text-[#F7F1F0]">
                      {completedDocs} {ui.schemeDetail.ofWord} {totalDocs}{' '}
                      {ui.schemeDetail.completedWord} ({checklistPercent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#191416] overflow-hidden border border-[#3A292D]">
                    <div
                      className="h-full bg-gradient-to-r from-[#A87575] to-[#E9B5AE] transition-all duration-300"
                      style={{ width: `${checklistPercent}%` }}
                    />
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {verifiedDocuments.map((doc, idx) => {
                    const isChecked = Boolean(checkedDocs[doc]);
                    return (
                      <li key={idx}>
                        <label
                          className={`flex items-start gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-[#352126]/70 border-[#D99591]/60 text-[#F7F1F0]'
                              : 'bg-[#191416] border-[#3A292D] text-[#BEB1B0] hover:border-[#D99591]/50 hover:text-[#F7F1F0]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleDocument(doc)}
                            className="sr-only"
                          />
                          {isChecked ? (
                            <CheckSquare
                              className="w-4 h-4 text-[#D99591] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="w-4 h-4 text-[#BEB1B0]/60 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`leading-relaxed ${
                              isChecked ? 'line-through text-[#BEB1B0]/75' : ''
                            }`}
                          >
                            {doc}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <p className="text-sm text-[#BEB1B0] italic">{unverifiedText}</p>
            )}
          </div>

          <p className="mt-4 pt-3 border-t border-[#3A292D] text-[11px] text-[#BEB1B0]/80">
            {ui.schemeDetail.checklistNote}
          </p>
        </section>
      </div>

      {/* Application Process */}
      <section className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] shadow-[0_8px_24px_rgba(8,5,7,0.4)] p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#F7F1F0] mb-4">
          {ui.schemeDetail.applicationProcessTitle}
        </h2>
        {verifiedSteps ? (
          <ol className="list-decimal ps-5 space-y-2.5 text-sm text-[#BEB1B0] leading-relaxed">
            {verifiedSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#BEB1B0] italic">{unverifiedText}</p>
        )}
      </section>

      {/* Official Links, Last Verified Date & Disclaimer */}
      <section className="rounded-xl bg-[#191416] border border-[#3A292D] p-6 text-xs sm:text-sm text-[#BEB1B0] space-y-2.5 leading-relaxed">
        <p>
          <strong className="text-[#F7F1F0]">
            {ui.schemeDetail.officialApplicationWebsite}
          </strong>{' '}
          {verifiedAppUrl ? (
            <SafeExternalLink
              href={verifiedAppUrl}
              className="text-[#D99591] font-medium hover:text-[#E9B5AE] hover:underline break-all"
            >
              <span dir="ltr">{verifiedAppUrl}</span>
            </SafeExternalLink>
          ) : (
            <span className="italic">{unverifiedText}</span>
          )}
        </p>

        <p>
          <strong className="text-[#F7F1F0]">
            {ui.schemeDetail.officialInformationSource}
          </strong>{' '}
          {verifiedSourceUrl ? (
            <SafeExternalLink
              href={verifiedSourceUrl}
              className="text-[#D99591] font-medium hover:text-[#E9B5AE] hover:underline break-all"
            >
              <span dir="ltr">{verifiedSourceUrl}</span>
            </SafeExternalLink>
          ) : (
            <span className="italic">{unverifiedText}</span>
          )}
        </p>

        <p className="tabular-nums">
          <strong className="text-[#F7F1F0]">{ui.schemeDetail.lastVerifiedDate}</strong>{' '}
          {verifiedDate}
        </p>

        <p className="pt-2 border-t border-[#3A292D] text-xs">
          <strong className="text-[#F7F1F0]">{ui.schemeDetail.importantNoticeLabel}</strong>{' '}
          {ui.schemeDetail.importantNoticeText}
        </p>
      </section>
    </div>
  );
}
