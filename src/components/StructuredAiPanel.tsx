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
        <div className="rounded-lg bg-[#102D46]/70 border border-[#83B9E8]/35 px-4 py-2.5 text-xs text-[#F4F7FA] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#83B9E8] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#83B9E8]">
              {ui.common.aiTranslated} <span aria-hidden="true">·</span> {data.language}
            </p>
            <p className="text-[#A9BDCE]">{ui.common.aiTranslatedNote}</p>
          </div>
        </div>
      )}

      {isDocumentMode && (
        <div className="rounded-lg bg-[#1F1B12] border border-amber-400/35 px-4 py-2.5 text-xs text-amber-200 leading-relaxed">
          <strong className="text-amber-300">{ui.aiPanel.unverifiedDocNoticeTitle}</strong>{' '}
          {ui.aiPanel.unverifiedDocNoticeBody}
        </div>
      )}

      {data.short_summary && (
        <div className="rounded-lg bg-[#0B1D2B] border border-[#29465B] p-4">
          <h4 className="text-xs font-semibold text-[#83B9E8] mb-1.5">
            {ui.aiPanel.shortSummary}
          </h4>
          <p className="text-sm text-[#F4F7FA] font-medium leading-relaxed whitespace-pre-line">
            {data.short_summary}
          </p>
        </div>
      )}

      <div>
        {isDocumentMode && (
          <h4 className="text-xs font-semibold text-[#83B9E8] mb-1.5">
            {ui.aiPanel.simpleExplanation}
          </h4>
        )}
        <div className="text-sm sm:text-[15px] text-[#F4F7FA] leading-relaxed whitespace-pre-line">
          {data.answer}
        </div>
      </div>

      {data.relevant_schemes && data.relevant_schemes.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#83B9E8] mb-2.5">
            {ui.aiPanel.referencedSchemes}
          </h4>
          <ul className="space-y-2">
            {data.relevant_schemes.map((item, idx) => (
              <li
                key={`${item.name}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#0B1D2B] rounded-lg px-3.5 py-2.5 border border-[#29465B] hover:border-[#83B9E8]/50 transition-colors"
              >
                <div className="min-w-0">
                  <span dir="ltr" className="font-semibold text-[#F4F7FA] block text-start">
                    {item.name}
                  </span>
                  {item.match_reason && (
                    <span className="text-xs text-[#A9BDCE] block mt-0.5">
                      {item.match_reason}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.slug && (
                    <Link
                      to={`/schemes/${item.slug}`}
                      className="text-xs font-semibold text-[#83B9E8] hover:text-[#DCE6EF] hover:underline whitespace-nowrap"
                    >
                      {ui.aiPanel.viewScheme}
                    </Link>
                  )}
                  {item.official_source_url && (
                    <SafeExternalLink
                      href={item.official_source_url}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#A9BDCE] hover:text-[#83B9E8] whitespace-nowrap"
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
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {isDocumentMode ? ui.aiPanel.eligibilityMentioned : ui.aiPanel.eligibilityNotes}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#A9BDCE]">
            {data.eligibility_notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {data.extracted_documents && data.extracted_documents.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {ui.aiPanel.requiredDocsMentioned}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#A9BDCE]">
            {data.extracted_documents.map((doc, idx) => (
              <li key={idx}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {data.application_instructions && data.application_instructions.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {ui.aiPanel.applicationStepsMentioned}
          </h4>
          <ol className="list-decimal ps-5 space-y-1.5 text-sm text-[#A9BDCE]">
            {data.application_instructions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {data.explicit_deadlines && data.explicit_deadlines.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {ui.aiPanel.importantDates}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#A9BDCE]">
            {data.explicit_deadlines.map((deadline, idx) => (
              <li key={idx}>{deadline}</li>
            ))}
          </ul>
        </div>
      )}

      {data.missing_information && data.missing_information.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {ui.aiPanel.missingInfo}
          </h4>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#A9BDCE]">
            {data.missing_information.map((info, idx) => (
              <li key={idx}>{info}</li>
            ))}
          </ul>
        </div>
      )}

      {data.source_urls && data.source_urls.length > 0 && (
        <div className="pt-4 border-t border-[#29465B]">
          <h4 className="text-xs font-semibold text-[#DCE6EF] mb-2">
            {isDocumentMode ? ui.aiPanel.unverifiedLinks : ui.aiPanel.officialSourceLinks}
          </h4>
          <div className="flex flex-wrap gap-3">
            {data.source_urls.map((url, idx) => (
              <SafeExternalLink
                key={`${url}-${idx}`}
                href={url}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#83B9E8] hover:text-[#DCE6EF] hover:underline break-all"
              >
                <span dir="ltr">{url}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </SafeExternalLink>
            ))}
          </div>
        </div>
      )}

      {data.disclaimer && (
        <p className="pt-3 border-t border-[#29465B] text-xs text-[#A9BDCE]/85 leading-relaxed">
          {data.disclaimer}
        </p>
      )}
    </div>
  );
}
