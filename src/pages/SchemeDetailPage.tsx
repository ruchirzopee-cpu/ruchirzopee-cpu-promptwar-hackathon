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

const UNVERIFIED_TEXT = 'Information not verified';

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
  const { language } = useLanguage();

  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const [aiExplanation, setAiExplanation] =
    useState<StructuredAIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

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
          setError(err instanceof Error ? err.message : 'Unable to load scheme.');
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
        <div className="h-72 rounded-xl bg-white border border-[#142B3B]/10 animate-pulse" />
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="max-w-[1050px] mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-xl border border-[#142B3B]/12 p-8 text-center">
          <h1 className="text-xl font-bold text-[#0C1B29]">Scheme Not Found</h1>
          <p className="text-sm text-[#273642] mt-2">
            {error || 'The requested scheme record could not be located.'}
          </p>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-lg bg-[#142B3B] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Schemes
          </Link>
        </div>
      </div>
    );
  }

  const isVerified = scheme.verification_status === 'verified';

  const verifiedCategory =
    isVerified && hasText(scheme.category) ? scheme.category : UNVERIFIED_TEXT;
  const verifiedMinistry =
    isVerified && hasText(scheme.ministry_or_department)
      ? scheme.ministry_or_department
      : UNVERIFIED_TEXT;
  const verifiedDate =
    isVerified && hasText(scheme.last_verified_at)
      ? scheme.last_verified_at
      : UNVERIFIED_TEXT;
  const verifiedOverview =
    isVerified && hasText(scheme.description) ? scheme.description : UNVERIFIED_TEXT;
  const verifiedPurpose =
    isVerified && hasText(scheme.purpose) ? scheme.purpose : UNVERIFIED_TEXT;
  const verifiedTargetAudience =
    isVerified && hasText(scheme.target_audience)
      ? scheme.target_audience
      : UNVERIFIED_TEXT;
  const verifiedState =
    isVerified && hasText(scheme.state) ? scheme.state : UNVERIFIED_TEXT;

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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#12736B] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Schemes
        </Link>
      </div>

      {/* Scheme Header & Overview Card */}
      <article className="bg-white rounded-xl border border-[#142B3B]/12 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#273642]/80 mb-3">
          <span className="font-semibold text-[#12736B]">{verifiedCategory}</span>
          <span aria-hidden="true">·</span>
          <span>
            {isVerified
              ? scheme.government_level === 'Central'
                ? 'Central Government'
                : `State Government (${verifiedState})`
              : UNVERIFIED_TEXT}
          </span>
          <span aria-hidden="true">·</span>
          <span>{verifiedMinistry}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#0C1B29] tabular-nums">
            {isVerified && verifiedDate !== UNVERIFIED_TEXT && !scheme.needs_reverification ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                Verified {verifiedDate}
              </>
            ) : isVerified && scheme.needs_reverification ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span className="text-amber-800">
                  Needs Re-verification ({verifiedDate})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                {UNVERIFIED_TEXT}
              </>
            )}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight mb-4">
          {scheme.name}
        </h1>

        {isVerified && scheme.needs_reverification && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 mb-5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Flagged for Re-verification:</strong>{' '}
              {scheme.reverification_reason ||
                'This record may be outdated. Please verify current eligibility criteria and benefits directly on the official government website.'}
            </span>
          </div>
        )}

        {!isVerified && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 mb-5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              This record is marked unverified. SchemeSaathi only displays verified official details and labels unverified fields as &ldquo;{UNVERIFIED_TEXT}&rdquo;.
            </span>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#12736B] mb-1.5">
            Scheme Overview
          </h2>
          <p className="text-base text-[#273642] leading-relaxed">
            {verifiedOverview}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-5 border-t border-[#142B3B]/10 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {officialVisitUrl ? (
              <SafeExternalLink
                href={officialVisitUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Visit Official Website
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </SafeExternalLink>
            ) : (
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F0ECE1] border border-[#142B3B]/15 text-[#273642] text-sm font-semibold">
                Official Website: {UNVERIFIED_TEXT}
              </span>
            )}

            <Link
              to="/eligibility"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              Find Eligibility
            </Link>

            <button
              type="button"
              onClick={handleExplainInLanguage}
              disabled={aiLoading || !isVerified}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Languages className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
              {aiLoading
                ? `Translating to ${language}...`
                : `Explain Simply in ${language}`}
            </button>

            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#142B3B]/20 text-[#0C1B29] hover:bg-[#F7F5EF] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Schemes
            </Link>
          </div>

          <p className="text-xs text-[#273642]/80">
            SchemeSaathi provides verified scheme guidance only and <strong>does not submit or process government applications</strong>. Apply directly on the official government website above.
          </p>
        </div>
      </article>

      {/* Optional Dynamic AI Translation / Simplification Panel */}
      {(aiLoading || aiError || aiExplanation) && (
        <section className="bg-white rounded-xl border border-[#168C83]/40 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#0C1B29] mb-4">
            AI Plain-Language Explanation ({language})
          </h2>
          {aiLoading ? (
            <p className="text-sm text-[#273642]">
              Generating simplified explanation in {language} while preserving official scheme names and portal links...
            </p>
          ) : aiError ? (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-red-900">{aiError}</p>
              <button
                type="button"
                onClick={handleExplainInLanguage}
                className="px-3.5 py-1.5 rounded-lg bg-[#142B3B] text-white text-xs font-semibold hover:bg-[#0C1B29] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Retry Translation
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
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">
            Purpose of the Scheme
          </h2>
          <p className="text-sm text-[#273642] leading-relaxed mb-4">
            {verifiedPurpose}
          </p>
          <div className="pt-4 border-t border-[#142B3B]/10 text-xs space-y-1.5">
            <p>
              <strong className="text-[#0C1B29]">Target Audience:</strong>{' '}
              <span className="text-[#273642]">{verifiedTargetAudience}</span>
            </p>
            <p>
              <strong className="text-[#0C1B29]">Coverage Area:</strong>{' '}
              <span className="text-[#273642]">{verifiedState}</span>
            </p>
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">
            Available Benefits
          </h2>
          {verifiedBenefits ? (
            <ul className="list-disc ps-5 space-y-2 text-sm text-[#273642] leading-relaxed">
              {verifiedBenefits.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#273642] italic">{UNVERIFIED_TEXT}</p>
          )}
        </section>

        {/* Eligibility */}
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">
            Eligibility Conditions
          </h2>
          {verifiedEligibility ? (
            <ul className="list-disc ps-5 space-y-2 text-sm text-[#273642] leading-relaxed">
              {verifiedEligibility.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#273642] italic">{UNVERIFIED_TEXT}</p>
          )}
        </section>

        {/* Required Documents & Interactive Checklist */}
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-semibold text-[#0C1B29]">
                Required Documents Checklist
              </h2>
              {verifiedDocuments && completedDocs > 0 && (
                <button
                  type="button"
                  onClick={handleResetChecklist}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#12736B] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>

            {verifiedDocuments ? (
              <>
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs text-[#273642] mb-1.5 tabular-nums">
                    <span>Mark documents as you prepare them</span>
                    <span className="font-semibold text-[#0C1B29]">
                      {completedDocs} of {totalDocs} completed ({checklistPercent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#D9F0EB] overflow-hidden">
                    <div
                      className="h-full bg-[#168C83] transition-all duration-300"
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
                              ? 'bg-[#D9F0EB]/55 border-[#168C83]/45 text-[#0C1B29]'
                              : 'bg-[#F7F5EF] border-[#142B3B]/10 text-[#273642] hover:border-[#168C83]/45'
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
                              className="w-4 h-4 text-[#12736B] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="w-4 h-4 text-[#273642]/55 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`leading-relaxed ${
                              isChecked ? 'line-through text-[#273642]/75' : ''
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
              <p className="text-sm text-[#273642] italic">{UNVERIFIED_TEXT}</p>
            )}
          </div>

          <p className="mt-4 pt-3 border-t border-[#142B3B]/10 text-[11px] text-[#273642]/75">
            Checklist progress is saved locally in your browser only. Do not upload or enter document numbers on SchemeSaathi.
          </p>
        </section>
      </div>

      {/* Application Process */}
      <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#0C1B29] mb-4">
          Application Process
        </h2>
        {verifiedSteps ? (
          <ol className="list-decimal ps-5 space-y-2.5 text-sm text-[#273642] leading-relaxed">
            {verifiedSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#273642] italic">{UNVERIFIED_TEXT}</p>
        )}
      </section>

      {/* Official Links, Last Verified Date & Disclaimer */}
      <section className="rounded-xl bg-[#F0ECE1] border border-[#142B3B]/12 p-6 text-xs sm:text-sm text-[#273642] space-y-2.5 leading-relaxed">
        <p>
          <strong className="text-[#0C1B29]">Official Application Website:</strong>{' '}
          {verifiedAppUrl ? (
            <SafeExternalLink
              href={verifiedAppUrl}
              className="text-[#12736B] font-medium hover:underline break-all"
            >
              {verifiedAppUrl}
            </SafeExternalLink>
          ) : (
            <span className="italic">{UNVERIFIED_TEXT}</span>
          )}
        </p>

        <p>
          <strong className="text-[#0C1B29]">Official Information Source:</strong>{' '}
          {verifiedSourceUrl ? (
            <SafeExternalLink
              href={verifiedSourceUrl}
              className="text-[#12736B] font-medium hover:underline break-all"
            >
              {verifiedSourceUrl}
            </SafeExternalLink>
          ) : (
            <span className="italic">{UNVERIFIED_TEXT}</span>
          )}
        </p>

        <p className="tabular-nums">
          <strong className="text-[#0C1B29]">Last Verified Date:</strong>{' '}
          {verifiedDate}
        </p>

        <p className="pt-2 border-t border-[#142B3B]/10 text-xs">
          <strong className="text-[#0C1B29]">Important Notice:</strong> SchemeSaathi is an informational citizen guide and does <strong>not</strong> process, accept, or approve government applications. Scheme guidelines, benefit amounts, and application timelines may be updated by the respective ministry or state department. Final eligibility and disbursement decisions rest solely with the concerned government authority.
        </p>
      </section>
    </div>
  );
}
