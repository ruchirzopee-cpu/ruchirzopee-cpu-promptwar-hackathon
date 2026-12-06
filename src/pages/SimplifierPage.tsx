import { FileText, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { simplifyDocument } from '../services/api';
import type { StructuredAIResponse } from '../types/scheme';

const SAMPLE_DEMONSTRATION_NOTICE = `SAMPLE DEMONSTRATION TEXT (For Testing Only):
Department of Higher Education Notice — Post-Matric Fee Assistance Renewal Guidelines.
Students enrolled in recognized undergraduate diploma or degree programmes during the academic session whose annual family income does not exceed Rs. 2,50,000 may submit their renewal application through the State Scholarship Portal. Applicants must attach a valid income certificate issued by the Tehsildar, previous semester marksheet showing promotion, institutional bonafide letter, and active bank passbook copy linked for DBT. Institution-level scrutiny must be completed before uploading. No closing date is specified in this sample excerpt; refer to the official circular PDF on scholarships.gov.in for notified dates.`;

export default function SimplifierPage() {
  const { language } = useLanguage();
  const [documentText, setDocumentText] = useState('');
  const [result, setResult] = useState<StructuredAIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!documentText.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await simplifyDocument({
        documentText: documentText.trim(),
        language,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to simplify the supplied text right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
          Document Simplifier
        </h1>
        <p className="text-sm sm:text-base text-[#273642] mt-2 leading-relaxed">
          Paste an official government notice, circular, or scheme description below. SchemeSaathi will translate and organize it into plain <strong>{language}</strong> without treating user-pasted text as independently verified.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white rounded-xl border border-[#142B3B]/12 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="simplifier-input"
              className="text-sm font-semibold text-[#0C1B29]"
            >
              Paste Notice or Scheme Text
            </label>
            <button
              type="button"
              onClick={() => setDocumentText(SAMPLE_DEMONSTRATION_NOTICE)}
              className="text-xs font-semibold text-[#12736B] hover:underline cursor-pointer"
            >
              Load Sample Demonstration Notice
            </button>
          </div>

          <textarea
            id="simplifier-input"
            rows={12}
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            placeholder="Paste official circular text, eligibility paragraphs, or required document lists here (do not include Aadhaar or bank account numbers)..."
            className="w-full p-4 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] leading-relaxed focus:bg-white focus:border-[#168C83] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#273642]/70 tabular-nums">
              {documentText.length} / 8,000 characters
            </span>
            <div className="flex items-center gap-2.5">
              {documentText && (
                <button
                  type="button"
                  onClick={() => {
                    setDocumentText('');
                    setResult(null);
                    setError('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#142B3B]/15 text-xs font-medium text-[#273642] hover:bg-[#F7F5EF] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
              <button
                type="submit"
                disabled={loading || documentText.trim().length < 30}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                {loading ? `Simplifying in ${language}...` : 'Simplify Notice'}
              </button>
            </div>
          </div>
        </form>

        <div className="lg:col-span-6 bg-white rounded-xl border border-[#142B3B]/12 p-6 min-h-[380px]">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-900 mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center">
              <p className="text-base font-semibold text-[#0C1B29]">
                Extracting key points in {language}...
              </p>
              <p className="text-sm text-[#273642]/75 mt-1.5">
                Organizing eligibility requirements, mentioned documents, and explicit deadlines only.
              </p>
            </div>
          ) : result ? (
            <StructuredAiPanel data={result} isDocumentMode />
          ) : (
            <div className="py-8 space-y-4">
              <h2 className="text-lg font-semibold text-[#0C1B29]">
                What the Document Simplifier Extracts
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#273642]">
                <li>Plain-language explanation in your selected Indian language or English.</li>
                <li>Summary of important conditions and key citizen takeaways.</li>
                <li>Eligibility requirements and documents explicitly mentioned in the text.</li>
                <li>Application instructions and deadlines <strong>only when explicitly stated</strong> in the supplied text.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
