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
    <article className="bg-white rounded-xl border border-[#142B3B]/12 p-6 flex flex-col justify-between transition-all duration-150 hover:border-[#168C83]/60 hover:shadow-[0_4px_16px_rgba(12,27,41,0.06)]">
      <div>
        {/* Unboxed zero-pill metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#273642]/75 mb-3">
          <span className="font-semibold text-[#12736B]">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{levelLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            {isVerified && !needsReverification ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                <span className="text-[#0C1B29] font-medium">
                  {ui.common.verified} ({scheme.last_verified_at})
                </span>
              </>
            ) : isVerified && needsReverification ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span className="text-amber-800 font-medium">
                  {ui.common.needsReverification} ({scheme.last_verified_at || ui.common.stale})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span className="text-amber-800 font-medium">{ui.common.unverifiedDemo}</span>
              </>
            )}
          </span>
        </div>

        {isInactive && (
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
            <span>{inactiveLabel}</span>
          </div>
        )}

        <h3 className="text-lg font-semibold text-[#0C1B29] leading-snug mb-2">
          {scheme.name}
        </h3>

        <p className="text-sm text-[#273642] leading-relaxed mb-4 line-clamp-3">
          {scheme.description}
        </p>
      </div>

      <div className="pt-4 border-t border-[#142B3B]/10 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[#273642]/65">
              {ui.common.targetBeneficiaries}
            </span>
            <span className="block text-xs font-medium text-[#0C1B29] truncate">
              {scheme.target_audience}
            </span>
          </div>

          <Link
            to={`/schemes/${scheme.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#0C1B29] bg-[#D9F0EB] hover:bg-[#168C83] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {ui.common.viewDetails}
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#273642]/70 pt-2 border-t border-[#142B3B]/6">
          <span className="truncate">{scheme.ministry_or_department}</span>
          <SafeExternalLink
            href={scheme.official_source_url}
            className="inline-flex items-center gap-1 font-semibold text-[#12736B] hover:underline whitespace-nowrap shrink-0"
          >
            {ui.common.officialSource}
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </SafeExternalLink>
        </div>
      </div>
    </article>
  );
}
