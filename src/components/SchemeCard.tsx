import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SchemeRecord } from '../types/scheme';

interface SchemeCardProps {
  scheme: SchemeRecord;
}

export default function SchemeCard({ scheme }: SchemeCardProps) {
  const isVerified = scheme.verification_status === 'verified';

  return (
    <article className="bg-white rounded-xl border border-[#142B3B]/12 p-6 flex flex-col justify-between transition-all duration-150 hover:border-[#168C83]/60 hover:shadow-[0_4px_16px_rgba(12,27,41,0.06)]">
      <div>
        {/* Unboxed zero-pill metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#273642]/75 mb-3">
          <span className="font-semibold text-[#12736B]">{scheme.category}</span>
          <span aria-hidden="true">·</span>
          <span>
            {scheme.government_level === 'Central'
              ? 'Central Government'
              : `State Government (${scheme.state})`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            {isVerified ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                <span className="text-[#0C1B29] font-medium">Verified</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <span className="text-amber-800 font-medium">Unverified</span>
              </>
            )}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-[#0C1B29] leading-snug mb-2">
          {scheme.name}
        </h3>

        <p className="text-sm text-[#273642] leading-relaxed mb-4 line-clamp-3">
          {scheme.description}
        </p>
      </div>

      <div className="pt-4 border-t border-[#142B3B]/10 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-[#273642]/65">
            Target Audience
          </span>
          <span className="block text-xs font-medium text-[#0C1B29] truncate">
            {scheme.target_audience}
          </span>
        </div>

        <Link
          to={`/schemes/${scheme.slug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#0C1B29] bg-[#D9F0EB] hover:bg-[#168C83] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          View Details
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
