import { ExternalLink, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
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
  const { ui } = useLanguage();
  const panelDir = getLanguageDirection(data.language);
  const showAiTranslated =
    Boolean(data.is_machine_translated) &&
    Boolean(data.language) &&
    data.language !== 'English';

  return (
    <div dir={panelDir} className="space-y-5">
      {showAiTranslated && (
        <div className="rounded-lg bg-[#21191C] border border-[#D99591]/35 px-4 py-2.5 text-xs text-[#F7F1F0] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#D99591] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#E9B5AE]">
              {ui.common.aiTranslated} <span aria-hidden="true">·</span> {data.language}
            </p>
            <p className="text-[#BEB1B0]">{ui.common.aiTranslatedNote}</p>
          </div>
        </div>
      )}

      {isDocumentMode && (
        <div className="rounded-lg bg-[#221B14] border border-amber-400/35 px-4 py-2.5 text-xs text-amber-200 leading-relaxed">
          <strong className="text-amber-300">{ui.aiPanel.unverifiedDocNoticeTitle}</strong>{' '}
          {ui.aiPanel.unverifiedDocNoticeBody}
        </div>
      )}

      {data.short_summary && (
        <div className="rounded-lg bg-[#191416] border border-[#3A292D] p-4">
          <h4 className="text-xs font-semibold text-[#D99591] mb-1.5">
            {ui.aiPanel.shortSummary}
          </h4>
          <p className="text-sm text-[#F7F1F0] font-medium leading-relaxed whitespace-pre-line">
            {data.short_summary}
          </p>
        </div>
      )}

      <div>
        {isDocumentMode && (
          <h4 className="text-xs font-semibold text-[#D99591] mb-1.5">
            {ui.aiPanel.simpleExplanation}
          </h4>
        )}
        <div className="text-sm sm:text-[15px] text-[#F7F1F0] leading-relaxed whitespace-pre-line">
          {data.answer}
        </div>
      </div>

      {data.relevant_schemes && data.relevant_schemes.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#D99591] mb-2.5">
            {ui.aiPanel.referencedSchemes}
          </h4>
          <ul className="space-y-2">
            {data.relevant_schemes.map((item, idx) => (
              <li
                key={`${item.name}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#191416] rounded-lg px-3.5 py-2.5 border border-[#3A292D] hover:border-[#D99591]/50 transition-colors"
              >
                <div className="min-w-0">
                  <span dir="ltr" className="font-semibold text-[#F7F1F0] block text-start">
                    {item.name}
                  </span>
                  {item.match_reason && (
                    <span className="text-xs text-[#BEB1B0] block mt-0.5">
                      {item.match_reason}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.slug && (
                    <Link
                      to={`/schemes/${item.slug}`}
                      className="text-xs font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline whitespace-nowrap"
                    >
                      {ui.aiPanel.viewScheme}
                    </Link>
                  )}
                  {item.official_source_url && (
                    <SafeExternalLink
                      href={item.official_source_url}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#BEB1B0] hover:text-[#D99591] whitespace-nowrap"
                    >
                      {ui.aiPanel.officialSource}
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
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {isDocumentMode ? ui.aiPanel.eligibilityMentioned : ui.aiPanel.eligibilityNotes}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#BEB1B0]">
            {data.eligibility_notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {data.extracted_documents && data.extracted_documents.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {ui.aiPanel.requiredDocsMentioned}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#BEB1B0]">
            {data.extracted_documents.map((doc, idx) => (
              <li key={idx}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {data.application_instructions && data.application_instructions.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {ui.aiPanel.applicationStepsMentioned}
          </h4>
          <ol className="list-decimal ps-5 space-y-1.5 text-sm text-[#BEB1B0]">
            {data.application_instructions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {data.explicit_deadlines && data.explicit_deadlines.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {ui.aiPanel.importantDates}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#BEB1B0]">
            {data.explicit_deadlines.map((deadline, idx) => (
              <li key={idx}>{deadline}</li>
            ))}
          </ul>
        </div>
      )}

      {data.missing_information && data.missing_information.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {ui.aiPanel.missingInfo}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#BEB1B0]">
            {data.missing_information.map((info, idx) => (
              <li key={idx}>{info}</li>
            ))}
          </ul>
        </div>
      )}

      {data.source_urls && data.source_urls.length > 0 && (
        <div className="pt-4 border-t border-[#3A292D]">
          <h4 className="text-xs font-semibold text-[#E9B5AE] mb-2">
            {isDocumentMode ? ui.aiPanel.unverifiedLinks : ui.aiPanel.officialSourceLinks}
          </h4>
          <div className="flex flex-wrap gap-3">
            {data.source_urls.map((url, idx) => (
              <SafeExternalLink
                key={`${url}-${idx}`}
                href={url}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D99591] hover:text-[#E9B5AE] hover:underline break-all"
              >
                <span dir="ltr">{url}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </SafeExternalLink>
            ))}
          </div>
        </div>
      )}

      {data.disclaimer && (
        <p className="pt-3 border-t border-[#3A292D] text-xs text-[#BEB1B0]/85 leading-relaxed">
          {data.disclaimer}
        </p>
      )}
    </div>
  );
}
