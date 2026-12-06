import { AlertTriangle, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import type { SchemeRecord } from '../types/scheme';
import SafeExternalLink from './SafeExternalLink';

interface SchemeCardProps {
  scheme: SchemeRecord;
}

export default function SchemeCard({ scheme }: SchemeCardProps) {
  const { ui } = useLanguage();
  const isVerified = scheme.verification_status === 'verified';
  const needsReverification = Boolean(scheme.needs_reverification);
  const schemeStatus = scheme.scheme_status || 'active';
  const isInactive = schemeStatus !== 'active';

  const categoryLabel =
    ui.categories[scheme.category as keyof typeof ui.categories] || scheme.category;

  const levelLabel =
    scheme.government_level === 'Central'
      ? ui.common.centralGovernment
      : scheme.government_level === 'UT'
      ? `${ui.common.utGovernment} (${scheme.state})`
      : `${ui.common.stateGovernment} (${scheme.state})`;

  const inactiveLabel =
    schemeStatus === 'discontinued'
      ? ui.common.statusDiscontinued
      : schemeStatus === 'expired'
      ? ui.common.statusExpired
      : ui.common.statusClosed;

  return (
    <article className="bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_10px_28px_rgba(8,5,7,0.45)] hover:border-[#D99591]/65 hover:shadow-[0_14px_36px_rgba(168,117,117,0.18)]">
      <div>
        {/* Unboxed zero-pill metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#BEB1B0] mb-3">
          <span className="font-semibold text-[#D99591]">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{levelLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            {isVerified && !needsReverification ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D99591]" aria-hidden="true" />
                <span className="text-[#E9B5AE] font-medium">
                  {ui.common.verified} ({scheme.last_verified_at})
                </span>
              </>
            ) : isVerified && needsReverification ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span className="text-amber-200 font-medium">
                  {ui.common.needsReverification} ({scheme.last_verified_at || ui.common.stale})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span className="text-amber-200 font-medium">{ui.common.unverifiedDemo}</span>
              </>
            )}
          </span>
        </div>

        {isInactive && (
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-200 bg-[#221B14] border border-amber-400/35 rounded-md px-2.5 py-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>{inactiveLabel}</span>
          </div>
        )}

        <h3 className="text-lg font-semibold text-[#F7F1F0] leading-snug mb-2">
          {scheme.name}
        </h3>

        <p className="text-sm text-[#BEB1B0] leading-relaxed mb-4 line-clamp-3">
          {scheme.description}
        </p>
      </div>

      <div className="pt-4 border-t border-[#3A292D] space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[#BEB1B0]/80">
              {ui.common.targetBeneficiaries}
            </span>
            <span className="block text-xs font-medium text-[#F7F1F0] truncate">
              {scheme.target_audience}
            </span>
          </div>

          <Link
            to={`/schemes/${scheme.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#100D0F] bg-[#E9B5AE] hover:bg-[#D99591] shadow-[0_4px_14px_rgba(217,149,145,0.2)] transition-colors duration-200 whitespace-nowrap shrink-0"
          >
            {ui.common.viewDetails}
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#BEB1B0]/85 pt-2 border-t border-[#3A292D]/80">
          <span className="truncate">{scheme.ministry_or_department}</span>
          <SafeExternalLink
            href={scheme.official_source_url}
            className="inline-flex items-center gap-1 font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline whitespace-nowrap shrink-0"
          >
            {ui.common.officialSource}
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </SafeExternalLink>
        </div>
      </div>
    </article>
  );
}
