import { CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import SafeExternalLink from '../components/SafeExternalLink';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { checkEligibilityHelp } from '../services/api';
import type { EligibilityAIResponse } from '../types/scheme';
import {
  AGE_GROUPS,
  BENEFICIARY_CATEGORIES,
  INCOME_RANGES,
  INDIAN_STATES_AND_UTS,
  OCCUPATIONS,
  STUDENT_STATUS_OPTIONS,
} from '../utils/constants';

export default function EligibilityFinderPage() {
  const { language } = useLanguage();
  const [ageGroup, setAgeGroup] = useState(AGE_GROUPS[1]);
  const [state, setState] = useState('Maharashtra');
  const [occupation, setOccupation] = useState(OCCUPATIONS[0]);
  const [studentStatus, setStudentStatus] = useState(STUDENT_STATUS_OPTIONS[0]);
  const [incomeRange, setIncomeRange] = useState(INCOME_RANGES[0]);
  const [beneficiaryCategory, setBeneficiaryCategory] = useState(
    BENEFICIARY_CATEGORIES[0]
  );

  const [result, setResult] = useState<EligibilityAIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await checkEligibilityHelp({
        ageGroup,
        state,
        occupation,
        studentStatus,
        incomeRange,
        beneficiaryCategory,
        language,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to evaluate eligibility right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
          Eligibility Finder
        </h1>
        <p className="text-sm sm:text-base text-[#273642] mt-2 leading-relaxed">
          Answer six basic non-sensitive questions to compare your profile against verified Central and State scheme eligibility rules. Output will be explained in <strong>{language}</strong>.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-xl bg-[#D9F0EB]/60 border border-[#168C83]/30 p-4 mb-8 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#12736B] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#0C1B29] leading-relaxed">
          <strong>Privacy First:</strong> SchemeSaathi never requests Aadhaar numbers, PAN cards, bank account details, or phone numbers. This tool provides informational guidance only and never guarantees eligibility — the concerned government authority makes the final decision.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl border border-[#142B3B]/12 p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-[#0C1B29]">Your Profile</h2>

          <div>
            <label htmlFor="elig-age" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              Age Group
            </label>
            <select
              id="elig-age"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {AGE_GROUPS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-state" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              State / Union Territory
            </label>
            <select
              id="elig-state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {INDIAN_STATES_AND_UTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-occupation" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              Primary Occupation
            </label>
            <select
              id="elig-occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {OCCUPATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-student" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              Student Status
            </label>
            <select
              id="elig-student"
              value={studentStatus}
              onChange={(e) => setStudentStatus(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {STUDENT_STATUS_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-income" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              Annual Family Income Range
            </label>
            <select
              id="elig-income"
              value={incomeRange}
              onChange={(e) => setIncomeRange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {INCOME_RANGES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-category" className="block text-xs font-semibold text-[#0C1B29] mb-1.5">
              Beneficiary Category (Optional / Voluntary)
            </label>
            <select
              id="elig-category"
              value={beneficiaryCategory}
              onChange={(e) => setBeneficiaryCategory(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {BENEFICIARY_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading ? `Checking Rules in ${language}...` : 'Check Potential Schemes'}
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-5 text-sm text-red-900">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-xl border border-[#142B3B]/12 p-8 text-center">
              <p className="text-base font-semibold text-[#0C1B29]">
                Comparing your responses against verified scheme rules...
              </p>
              <p className="text-sm text-[#273642]/75 mt-1.5">
                Preparing matching notes and missing verification steps in {language}.
              </p>
            </div>
          ) : result ? (
            <>
              <div className="bg-white rounded-xl border border-[#142B3B]/12 p-6">
                <h2 className="text-lg font-bold text-[#0C1B29] mb-4">
                  AI Eligibility Guidance ({language})
                </h2>
                <StructuredAiPanel data={result} />
              </div>

              {result.matched_records && result.matched_records.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-[#0C1B29]">
                    Potentially Relevant Verified Schemes ({result.matched_records.length})
                  </h3>
                  {result.matched_records.map(({ scheme, matchedConditions, missingOrCheckPoints }) => (
                    <div
                      key={scheme.id}
                      className="bg-white rounded-xl border border-[#142B3B]/12 p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#273642]/75 mb-1">
                            <span className="font-semibold text-[#12736B]">{scheme.category}</span>{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span>
                              {scheme.government_level === 'Central'
                                ? 'Central Government'
                                : `State (${scheme.state})`}
                            </span>
                          </p>
                          <h4 className="text-lg font-semibold text-[#0C1B29]">
                            {scheme.name}
                          </h4>
                        </div>
                        <Link
                          to={`/schemes/${scheme.slug}`}
                          className="px-3.5 py-2 rounded-lg bg-[#D9F0EB] hover:bg-[#168C83] hover:text-white text-xs font-semibold text-[#0C1B29] transition-colors whitespace-nowrap"
                        >
                          View Details
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#142B3B]/10">
                        <div>
                          <p className="text-xs font-semibold text-[#0C1B29] mb-2 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
                            Conditions That Appear to Match
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-[#273642]">
                            {matchedConditions.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[#0C1B29] mb-2">
                            Missing Info / Authority Verification Required
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-[#273642]">
                            {missingOrCheckPoints.map((m, idx) => (
                              <li key={idx}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#142B3B]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="text-[#273642]/75 tabular-nums">
                          Verified: {scheme.last_verified_at}
                        </span>
                        <SafeExternalLink
                          href={scheme.official_source_url}
                          className="inline-flex items-center gap-1 font-semibold text-[#12736B] hover:underline"
                        >
                          Confirm on Official Portal
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </SafeExternalLink>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-[#142B3B]/12 p-6 text-sm text-[#273642]">
                  No schemes in our current verified database matched all of your selected criteria directly. Please review the full{' '}
                  <Link to="/schemes" className="font-semibold text-[#12736B] hover:underline">
                    scheme directory
                  </Link>{' '}
                  or check{' '}
                  <SafeExternalLink
                    href="https://www.myscheme.gov.in/"
                    className="font-semibold text-[#12736B] hover:underline"
                  >
                    myScheme.gov.in
                  </SafeExternalLink>
                  .
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-xl border border-[#142B3B]/12 p-8">
              <h2 className="text-lg font-semibold text-[#0C1B29] mb-2">
                How Eligibility Matching Works
              </h2>
              <p className="text-sm text-[#273642] leading-relaxed mb-4">
                Complete the form on the left and click <strong>Check Potential Schemes</strong>. SchemeSaathi will:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#273642]">
                <li>Compare your answers solely against verified scheme records.</li>
                <li>Highlight which conditions appear to match your profile.</li>
                <li>Clearly point out missing details (such as land records, SECC listing, or institute verification).</li>
                <li>Provide direct official government source links without guaranteeing approval.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
