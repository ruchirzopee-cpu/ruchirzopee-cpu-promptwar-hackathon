import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  HeartPulse,
  Home,
  MessageSquare,
  Search,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SchemeCard from '../components/SchemeCard';
import SafeExternalLink from '../components/SafeExternalLink';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { askAssistant, fetchSchemes } from '../services/api';
import type { SchemeCategory, SchemeRecord, StructuredAIResponse } from '../types/scheme';

const CATEGORY_CARDS: Array<{
  category: SchemeCategory;
  subtitle: string;
  Icon: typeof BookOpen;
}> = [
  { category: 'Education', subtitle: 'Scholarships & fee support', Icon: BookOpen },
  { category: 'Agriculture', subtitle: 'Farmer income & crop support', Icon: Sprout },
  { category: 'Women Empowerment', subtitle: 'Maternity, savings & enterprise', Icon: Users },
  { category: 'Healthcare', subtitle: 'Hospitalization & medical cover', Icon: HeartPulse },
  { category: 'Employment', subtitle: 'Job matching & career centres', Icon: Briefcase },
  { category: 'Business', subtitle: 'Micro-credit & startup loans', Icon: Building2 },
  { category: 'Housing', subtitle: 'Urban & rural pucca homes', Icon: Home },
  { category: 'Social Welfare', subtitle: 'Pensions & citizen security', Icon: ShieldCheck },
];

const PREVIEW_QUESTIONS = [
  'What scholarships are available for engineering or college students?',
  'What government schemes support farmers?',
  'Explain government schemes for women.',
];

export default function HomePage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredSchemes, setFeaturedSchemes] = useState<SchemeRecord[]>([]);
  const [loadingSchemes, setLoadingSchemes] = useState(true);
  const [heroImgError, setHeroImgError] = useState(false);

  const [previewPrompt, setPreviewPrompt] = useState(PREVIEW_QUESTIONS[0]);
  const [previewResponse, setPreviewResponse] = useState<StructuredAIResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchSchemes()
      .then((list) => {
        if (mounted) {
          setFeaturedSchemes(list.slice(0, 3));
          setLoadingSchemes(false);
        }
      })
      .catch(() => {
        if (mounted) setLoadingSchemes(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function handleHeroSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/schemes');
      return;
    }
    navigate(`/assistant?q=${encodeURIComponent(trimmed)}`);
  }

  async function handleRunPreview(questionToAsk: string) {
    setPreviewPrompt(questionToAsk);
    setPreviewLoading(true);
    setPreviewError('');
    try {
      const res = await askAssistant({
        question: questionToAsk,
        language,
      });
      setPreviewResponse(res);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Unable to fetch AI preview.');
    } finally {
      setPreviewLoading(false);
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#142B3B]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#12736B] tracking-wide mb-3">
                Citizen Welfare Guide · 22 Scheduled Indian Languages & English
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-bold text-[#0C1B29] leading-[1.12] tracking-tight mb-4">
                Government Schemes, Made Simple.
              </h1>

              <p className="text-base sm:text-lg text-[#273642] leading-relaxed mb-6 max-w-xl">
                Your Benefits. Your Rights. Made Simple. Discover verified Central and State welfare schemes, check potential eligibility without sharing sensitive IDs, and read plain-language explanations in your preferred language.
              </p>

              {/* AI-Powered Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 mb-5"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#273642]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ask anything, e.g. 'scholarships for college students' or 'farmer support'"
                    aria-label="Search government schemes with AI"
                    className="w-full h-12 pl-10 pr-4 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/20 text-sm text-[#0C1B29] placeholder:text-[#273642]/55 focus:bg-white focus:border-[#168C83] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-5 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  AI Search
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  Explore Schemes
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/eligibility"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  Find My Benefits
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#142B3B]/10 bg-[#142B3B]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_civic_india_1796534750006.jpg"
                    alt="Indian college student and senior community member reviewing simplified welfare scheme documents at a civic resource center"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-8 flex flex-col justify-end bg-gradient-to-br from-[#142B3B] to-[#0C1B29] text-white">
                    <p className="text-sm font-semibold text-[#D9F0EB]">SchemeSaathi Citizen Desk</p>
                    <p className="text-xl font-bold mt-1">Verified Welfare Guidance</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Scheme Categories */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              Popular Scheme Categories
            </h2>
            <p className="text-sm text-[#273642] mt-1.5">
              Browse verified Central and State welfare initiatives organized by citizen need.
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#12736B] hover:underline whitespace-nowrap"
          >
            View full directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORY_CARDS.map(({ category, subtitle, Icon }) => (
            <Link
              key={category}
              to={`/schemes?category=${encodeURIComponent(category)}`}
              className="group bg-white rounded-xl border border-[#142B3B]/12 p-5 transition-all duration-150 hover:border-[#168C83] hover:shadow-[0_4px_14px_rgba(12,27,41,0.06)]"
            >
              <div className="w-10 h-10 rounded-lg bg-[#D9F0EB] text-[#0C1B29] flex items-center justify-center mb-4 group-hover:bg-[#12736B] group-hover:text-white transition-colors duration-150">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#0C1B29]">{category}</h3>
              <p className="text-xs text-[#273642]/80 mt-1">{subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Built for Every Citizen - Visual Editorial Strip */}
      <section className="bg-white border-y border-[#142B3B]/10 py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              Designed for Students, Farmers, Women & Entrepreneurs
            </h2>
            <p className="text-sm text-[#273642] mt-2 leading-relaxed">
              Complex government circulars often create barriers for the citizens they are meant to serve. SchemeSaathi translates official records into practical steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/schemes?category=Education"
              className="group rounded-xl overflow-hidden border border-[#142B3B]/12 bg-[#F7F5EF] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#142B3B]">
                <img
                  src="/src/assets/images/impact_education_india_1796534750428.jpg"
                  alt="Indian college students studying in a sunlit library"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#12736B]">Students & Scholars</p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  Scholarships & Fee Support
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
                  National Scholarship Portal and state fee-reimbursement programmes explained clearly.
                </p>
              </div>
            </Link>

            <Link
              to="/schemes?category=Agriculture"
              className="group rounded-xl overflow-hidden border border-[#142B3B]/12 bg-[#F7F5EF] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#142B3B]">
                <img
                  src="/src/assets/images/impact_agriculture_india_1796534750379.jpg"
                  alt="Indian farmer standing in a green terraced agricultural field at sunrise"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#12736B]">Farmers & Rural Households</p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  Direct Income & Rural Housing
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
                  Explore PM-KISAN, rural housing assistance, and rural social security coverage.
                </p>
              </div>
            </Link>

            <Link
              to="/schemes?category=Women%20Empowerment"
              className="group rounded-xl overflow-hidden border border-[#142B3B]/12 bg-[#F7F5EF] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#142B3B]">
                <img
                  src="/src/assets/images/impact_women_enterprise_1796534751987.jpg"
                  alt="Indian woman entrepreneur working in her sunlit tailoring and handicraft studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#12736B]">Women & Micro-Entrepreneurs</p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  Maternity, Savings & Business Credit
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
                  Access PMMVY, Sukanya Samriddhi, MUDRA collateral-free credit, and Stand-Up India.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Verified Schemes */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              Featured Verified Schemes
            </h2>
            <p className="text-sm text-[#273642] mt-1.5">
              Every record below includes an official government source link and verification date.
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#12736B] hover:underline whitespace-nowrap"
          >
            Explore all schemes →
          </Link>
        </div>

        {loadingSchemes ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-xl bg-white border border-[#142B3B]/10 p-6 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-[#142B3B] text-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              How SchemeSaathi Works
            </h2>
            <p className="text-sm text-white/80 mt-2">
              Three straightforward steps to understand benefits without middlemen or confusing legal jargon.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">01</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                Share Non-Sensitive Profile Details
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                Select your state, age group, occupation, student status, and income bracket. We never ask for Aadhaar, PAN, or bank numbers.
              </p>
            </div>

            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">02</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                Understand Rules in Your Language
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                Use the AI Assistant or Document Simplifier to translate official scheme requirements into any of the 22 scheduled Indian languages.
              </p>
            </div>

            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">03</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                Apply Directly on Official Portals
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                Follow step-by-step document checklists and click directly through to verified <span className="font-mono">.gov.in</span> portals to apply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Interactive Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white rounded-2xl border border-[#142B3B]/12 p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#12736B] mb-2">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>AI Assistant Preview</span>
              </div>
              <h2 className="text-2xl font-bold text-[#0C1B29] tracking-tight mb-3">
                Ask a Question in Simple Words
              </h2>
              <p className="text-sm text-[#273642] leading-relaxed mb-5">
                Try a sample question below to see how SchemeSaathi summarizes verified schemes in <strong>{language}</strong> with official source links.
              </p>

              <div className="space-y-2.5 mb-6">
                {PREVIEW_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleRunPreview(q)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors duration-150 cursor-pointer ${
                      previewPrompt === q && previewResponse
                        ? 'bg-[#D9F0EB]/60 border-[#168C83] text-[#0C1B29] font-medium'
                        : 'bg-[#F7F5EF] border-[#142B3B]/12 text-[#273642] hover:border-[#168C83]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Open Full AI Assistant
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/simplifier"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#142B3B]/20 text-[#0C1B29] hover:bg-[#F7F5EF] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Simplify a Notice
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F7F5EF] rounded-xl border border-[#142B3B]/10 p-6 min-h-[260px]">
              {previewLoading ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-[#0C1B29]">
                    Preparing grounded answer in {language}...
                  </p>
                  <p className="text-xs text-[#273642]/75 mt-1">
                    Checking verified scheme records and official portal citations.
                  </p>
                </div>
              ) : previewError ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-900">
                  {previewError}
                </div>
              ) : previewResponse ? (
                <StructuredAiPanel data={previewResponse} />
              ) : (
                <div className="py-8">
                  <p className="text-sm font-semibold text-[#0C1B29] mb-2">
                    Select any question on the left for a live grounded response
                  </p>
                  <p className="text-sm text-[#273642]/80 leading-relaxed mb-4">
                    SchemeSaathi strictly uses verified scheme entries, avoids inventing benefit figures or deadlines, and attaches direct links to official government websites.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRunPreview(PREVIEW_QUESTIONS[0])}
                    className="px-4 py-2 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Run Sample Query Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust and Official Source Information */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-xl bg-white border border-[#142B3B]/12 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#12736B] mb-2">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Official-Source Verification & Privacy Standard</span>
            </div>
            <h2 className="text-xl font-bold text-[#0C1B29]">
              Grounded in Official Government Portals
            </h2>
            <p className="text-sm text-[#273642] mt-2 leading-relaxed">
              SchemeSaathi cross-references records against{' '}
              <SafeExternalLink
                href="https://www.myscheme.gov.in/"
                className="font-semibold text-[#12736B] hover:underline"
              >
                myScheme.gov.in
              </SafeExternalLink>
              , the{' '}
              <SafeExternalLink
                href="https://scholarships.gov.in/"
                className="font-semibold text-[#12736B] hover:underline"
              >
                National Scholarship Portal
              </SafeExternalLink>
              , and official ministry websites. We never collect Aadhaar numbers, bank accounts, or sensitive personal identifiers, and final eligibility is always determined by the concerned authority.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/eligibility"
              className="px-4 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Check Potential Eligibility
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
