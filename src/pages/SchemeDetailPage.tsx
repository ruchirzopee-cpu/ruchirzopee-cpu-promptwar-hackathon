import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Languages,
  AlertTriangle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SafeExternalLink from '../components/SafeExternalLink';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { explainScheme, fetchSchemeBySlug } from '../services/api';
import type { SchemeRecord, StructuredAIResponse } from '../types/scheme';

export default function SchemeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();

  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    if (!scheme) return;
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

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12">
        <div className="h-72 rounded-xl bg-white border border-[#142B3B]/10 animate-pulse" />
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12">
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
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const isVerified = scheme.verification_status === 'verified';

  return (
    <div className="max-w-[1050px] mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <Link
          to="/schemes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#12736B] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Explore Schemes
        </Link>
      </div>

      {/* Header Card */}
      <article className="bg-white rounded-xl border border-[#142B3B]/12 p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#273642]/80 mb-3">
          <span className="font-semibold text-[#12736B]">{scheme.category}</span>
          <span aria-hidden="true">·</span>
          <span>
            {scheme.government_level === 'Central'
              ? 'Central Government'
              : `State Government (${scheme.state})`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{scheme.ministry_or_department}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#0C1B29] tabular-nums">
            {isVerified ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                Verified {scheme.last_verified_at}
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                Unverified
              </>
            )}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight mb-3">
          {scheme.name}
        </h1>

        <p className="text-base text-[#273642] leading-relaxed mb-6">
          {scheme.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-[#142B3B]/10">
          <SafeExternalLink
            href={scheme.official_application_url}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Official Application Portal
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </SafeExternalLink>

          <SafeExternalLink
            href={scheme.official_source_url}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#142B3B]/20 text-[#0C1B29] hover:bg-[#F7F5EF] text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Official Source Attribution
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </SafeExternalLink>

          <button
            type="button"
            onClick={handleExplainInLanguage}
            disabled={aiLoading || !isVerified}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Languages className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
            {aiLoading
              ? `Translating to ${language}...`
              : `Explain Simply in ${language}`}
          </button>
        </div>
      </article>

      {/* Optional Dynamic AI Translation / Simplification Panel */}
      {(aiLoading || aiError || aiExplanation) && (
        <section className="bg-white rounded-xl border border-[#168C83]/40 p-6 sm:p-8 mb-8">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">Purpose</h2>
          <p className="text-sm text-[#273642] leading-relaxed mb-4">
            {scheme.purpose}
          </p>
          <div className="pt-4 border-t border-[#142B3B]/10 text-xs space-y-1.5">
            <p>
              <strong className="text-[#0C1B29]">Target Audience:</strong>{' '}
              <span className="text-[#273642]">{scheme.target_audience}</span>
            </p>
            <p>
              <strong className="text-[#0C1B29]">Coverage Area:</strong>{' '}
              <span className="text-[#273642]">{scheme.state}</span>
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">Benefits</h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#273642] leading-relaxed">
            {scheme.benefits.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">
            Eligibility Requirements
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#273642] leading-relaxed">
            {scheme.eligibility.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
          <h2 className="text-lg font-semibold text-[#0C1B29] mb-3">
            Required Documents
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#273642] leading-relaxed">
            {scheme.required_documents.map((doc, idx) => (
              <li key={idx}>{doc}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Application Process */}
      <section className="bg-white rounded-xl border border-[#142B3B]/12 p-6 sm:p-8 mb-8">
        <h2 className="text-lg font-semibold text-[#0C1B29] mb-4">
          Application Process
        </h2>
        <ol className="list-decimal pl-5 space-y-2.5 text-sm text-[#273642] leading-relaxed">
          {scheme.application_steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      </section>

      {/* Source & Disclaimer */}
      <section className="rounded-xl bg-[#F0ECE1] border border-[#142B3B]/12 p-6 text-xs text-[#273642] space-y-2 leading-relaxed">
        <p>
          <strong className="text-[#0C1B29]">Official Source URL:</strong>{' '}
          <SafeExternalLink
            href={scheme.official_source_url}
            className="text-[#12736B] font-medium hover:underline break-all"
          >
            {scheme.official_source_url}
          </SafeExternalLink>
        </p>
        <p className="tabular-nums">
          <strong className="text-[#0C1B29]">Last Verified Date:</strong>{' '}
          {scheme.last_verified_at}
        </p>
        <p>
          <strong className="text-[#0C1B29]">Disclaimer:</strong> SchemeSaathi is an informational citizen guide. Scheme guidelines, benefit amounts, and submission windows may be updated by the respective ministry or state department. Final eligibility and disbursement decisions rest solely with the concerned government authority.
        </p>
      </section>
    </div>
  );
}
