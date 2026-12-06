import { ExternalLink, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StructuredAIResponse } from '../types/scheme';
import { getLanguageDirection } from '../utils/languages';
import SafeExternalLink from './SafeExternalLink';

interface StructuredAiPanelProps {
  data: StructuredAIResponse;
  isDocumentMode?: boolean;
}

export default function StructuredAiPanel({
  data,
  isDocumentMode = false,
}: StructuredAiPanelProps) {
  const panelDir = getLanguageDirection(data.language);
  const showAiTranslated =
    Boolean(data.is_machine_translated) &&
    Boolean(data.language) &&
    data.language !== 'English';

  return (
    <div dir={panelDir} className="space-y-5">
      {showAiTranslated && (
        <div className="rounded-lg bg-[#D9F0EB]/60 border border-[#168C83]/25 px-4 py-2.5 text-xs text-[#0C1B29] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#12736B] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#0C1B29]">
              AI translated <span aria-hidden="true">·</span> {data.language}
            </p>
            <p className="text-[#273642]">
              Official scheme names and government URLs remain preserved. Verify final criteria on the official source portal.
            </p>
          </div>
        </div>
      )}

      {isDocumentMode && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-950 leading-relaxed">
          <strong>Unverified User-Provided Text · AI Explanation Only:</strong> This breakdown summarizes text you pasted and is not official government advice. Confirm all rules and dates directly on official{' '}
          <span dir="ltr" className="font-mono">
            .gov.in
          </span>{' '}
          portals.
        </div>
      )}

      {data.short_summary && (
        <div className="rounded-lg bg-[#F7F5EF] border border-[#142B3B]/10 p-4">
          <h4 className="text-xs font-semibold text-[#12736B] mb-1.5">
            Short Summary
          </h4>
          <p className="text-sm text-[#0C1B29] font-medium leading-relaxed whitespace-pre-line">
            {data.short_summary}
          </p>
        </div>
      )}

      <div>
        {isDocumentMode && (
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-1.5">
            Simple Explanation
          </h4>
        )}
        <div className="text-sm sm:text-[15px] text-[#273642] leading-relaxed whitespace-pre-line">
          {data.answer}
        </div>
      </div>

      {data.relevant_schemes && data.relevant_schemes.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2.5">
            Referenced Verified Schemes
          </h4>
          <ul className="space-y-2">
            {data.relevant_schemes.map((item, idx) => (
              <li
                key={`${item.name}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#F7F5EF] rounded-lg px-3.5 py-2.5 border border-[#142B3B]/10"
              >
                <div className="min-w-0">
                  <span dir="ltr" className="font-semibold text-[#0C1B29] block">
                    {item.name}
                  </span>
                  {item.match_reason && (
                    <span className="text-xs text-[#273642]/80 block mt-0.5">
                      {item.match_reason}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.slug && (
                    <Link
                      to={`/schemes/${item.slug}`}
                      className="text-xs font-semibold text-[#12736B] hover:underline whitespace-nowrap"
                    >
                      View Scheme
                    </Link>
                  )}
                  {item.official_source_url && (
                    <SafeExternalLink
                      href={item.official_source_url}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#142B3B] hover:text-[#12736B] whitespace-nowrap"
                    >
                      Official Source
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </SafeExternalLink>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.eligibility_notes && data.eligibility_notes.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            {isDocumentMode ? 'Important Eligibility Conditions Mentioned' : 'Eligibility Notes'}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#273642]">
            {data.eligibility_notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {data.extracted_documents && data.extracted_documents.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            Required Documents Mentioned
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#273642]">
            {data.extracted_documents.map((doc, idx) => (
              <li key={idx}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {data.application_instructions && data.application_instructions.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            Application Steps Mentioned
          </h4>
          <ol className="list-decimal ps-5 space-y-1.5 text-sm text-[#273642]">
            {data.application_instructions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {data.explicit_deadlines && data.explicit_deadlines.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            Important Dates Explicitly Present in Source Text
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#273642]">
            {data.explicit_deadlines.map((deadline, idx) => (
              <li key={idx}>{deadline}</li>
            ))}
          </ul>
        </div>
      )}

      {data.missing_information && data.missing_information.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            Information to Verify or Missing Details
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#273642]">
            {data.missing_information.map((info, idx) => (
              <li key={idx}>{info}</li>
            ))}
          </ul>
        </div>
      )}

      {data.source_urls && data.source_urls.length > 0 && (
        <div className="pt-4 border-t border-[#142B3B]/10">
          <h4 className="text-xs font-semibold text-[#0C1B29] mb-2">
            Official Source Links
          </h4>
          <div className="flex flex-wrap gap-3">
            {data.source_urls.map((url, idx) => (
              <SafeExternalLink
                key={`${url}-${idx}`}
                href={url}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#12736B] hover:underline break-all"
              >
                {url}
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </SafeExternalLink>
            ))}
          </div>
        </div>
      )}

      {data.disclaimer && (
        <p className="pt-3 border-t border-[#142B3B]/10 text-xs text-[#273642]/75 leading-relaxed">
          {data.disclaimer}
        </p>
      )}
    </div>
  );
}
