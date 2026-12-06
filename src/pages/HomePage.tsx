import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  CheckCircle2,
  FileText,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Home,
  Landmark,
  MessageSquare,
  Search,
  ShieldCheck,
  Sprout,
  Trees,
  Trophy,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SafeExternalLink from '../components/SafeExternalLink';
import SchemeCard from '../components/SchemeCard';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { askAssistant, fetchSchemeStats, fetchSchemes } from '../services/api';
import type { SchemeCategory, SchemeRecord, StructuredAIResponse } from '../types/scheme';

const CATEGORY_ICONS: Array<{
  category: SchemeCategory;
  Icon: typeof BookOpen;
}> = [
  { category: 'Education and scholarships', Icon: BookOpen },
  { category: 'Agriculture and farmers', Icon: Sprout },
  { category: 'Women and child development', Icon: Users },
  { category: 'Health and wellness', Icon: HeartPulse },
  { category: 'Housing and shelter', Icon: Home },
  { category: 'Employment and skill development', Icon: Briefcase },
  { category: 'Business and entrepreneurship', Icon: Building2 },
  { category: 'Banking, financial services and insurance', Icon: Landmark },
  { category: 'Social welfare and empowerment', Icon: ShieldCheck },
  { category: 'SC/ST/OBC and minority welfare', Icon: Handshake },
  { category: 'Disability assistance', Icon: Accessibility },
  { category: 'Senior citizen welfare', Icon: HeartHandshake },
  { category: 'Rural development', Icon: Trees },
  { category: 'Sports and culture', Icon: Trophy },
  { category: 'Transport and infrastructure', Icon: Bus },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { language, ui } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredSchemes, setFeaturedSchemes] = useState<SchemeRecord[]>([]);
  const [totalDirectoryCount, setTotalDirectoryCount] = useState<number>(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loadingSchemes, setLoadingSchemes] = useState(true);
  const [heroImgError, setHeroImgError] = useState(false);

  const [previewPrompt, setPreviewPrompt] = useState('');
  const [previewResponse, setPreviewResponse] = useState<StructuredAIResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchSchemes({ limit: 3, sort: 'name-asc' }),
      fetchSchemeStats().catch(() => null),
    ])
      .then(([list, stats]) => {
        if (mounted) {
          setFeaturedSchemes(list.slice(0, 3));
          if (stats) {
            setTotalDirectoryCount(stats.totalSchemes);
            setCategoryCounts(stats.categoryCounts || {});
          }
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
      setPreviewError(err instanceof Error ? err.message : ui.home.previewErrorFallback);
    } finally {
      setPreviewLoading(false);
    }
  }

  return (
    <div className="bg-[#100D0F] text-[#F7F1F0]">
      {/* Hero Section with Subtle Gradient Waves */}
      <section
        className="relative overflow-hidden border-b border-[#3A292D]"
        style={{
          background: 'linear-gradient(120deg, #100D0F 0%, #352126 55%, #A87575 100%)',
        }}
      >
        {/* Subtle Rose Gold Gradient Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
        >
          <defs>
            <linearGradient id="rose-wave-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E9B5AE" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#D99591" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#100D0F" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="rose-wave-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E9B5AE" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#A87575" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#100D0F" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60,340 C240,220 520,460 880,300 C1150,180 1320,250 1500,140 L1500,520 L-60,520 Z"
            fill="url(#rose-wave-1)"
          />
          <path
            d="M-80,140 C260,30 480,290 860,180 C1140,100 1310,160 1500,60"
            fill="none"
            stroke="url(#rose-wave-2)"
            strokeWidth="1.5"
          />
          <path
            d="M-40,420 C320,290 620,490 980,350 C1210,260 1360,320 1500,230"
            fill="none"
            stroke="#E9B5AE"
            strokeOpacity="0.16"
            strokeWidth="1.25"
          />
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-0 w-[440px] h-[440px] rounded-full bg-[#D99591]/10 blur-3xl"
        />

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#E9B5AE] tracking-wide mb-3 tabular-nums">
                {ui.home.kicker}
                {totalDirectoryCount > 0 ? ` · ${totalDirectoryCount} Verified Schemes` : ''}
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-bold text-[#F7F1F0] leading-[1.12] tracking-tight mb-4">
                {ui.home.title}
              </h1>

              <p className="text-base sm:text-lg text-[#BEB1B0] leading-relaxed mb-6 max-w-xl">
                {ui.home.subtitle}
              </p>

              {/* Prominent AI-Powered Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 mb-5 p-1.5 rounded-xl bg-[#100D0F]/75 backdrop-blur-md border border-[#3A292D] focus-within:border-[#D99591]/65 shadow-[0_14px_36px_rgba(8,5,7,0.55)] transition-colors duration-200"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#D99591] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={ui.home.searchPlaceholder}
                    aria-label={ui.home.searchAriaLabel}
                    className="w-full h-12 ps-10 pe-4 rounded-lg bg-[#191416] border border-transparent text-sm text-[#F7F1F0] placeholder:text-[#BEB1B0]/70 focus:border-[#D99591] focus:bg-[#21191C] focus:outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.22)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {ui.home.searchButton}
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/eligibility"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold transition-colors duration-200 whitespace-nowrap shadow-[0_8px_24px_rgba(217,149,145,0.22)]"
                >
                  {ui.home.primaryCta}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#191416]/85 hover:bg-[#21191C] border border-[#3A292D] hover:border-[#D99591]/65 text-[#F7F1F0] text-sm font-semibold transition-colors duration-200 whitespace-nowrap"
                >
                  {ui.home.secondaryCta}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#D99591]/35 bg-[#21191C] shadow-[0_20px_50px_rgba(8,5,7,0.6),0_0_28px_rgba(168,117,117,0.18)]">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_civic_india_1796534750006.jpg"
                    alt="Indian college student and senior community member reviewing simplified welfare scheme documents at a civic resource center"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover brightness-95"
                  />
                ) : (
                  <div className="w-full h-full p-8 flex flex-col justify-end bg-gradient-to-br from-[#100D0F] via-[#21191C] to-[#352126] text-[#F7F1F0]">
                    <p className="text-sm font-semibold text-[#D99591]">
                      {ui.home.heroFallbackKicker}
                    </p>
                    <p className="text-xl font-bold mt-1">{ui.home.heroFallbackTitle}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Scheme Categories (All 15 Categories with Live Scheme Counts) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="w-8 h-0.5 bg-[#D99591] mb-3" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F7F1F0] tracking-tight">
              {ui.home.categoriesTitle}
            </h2>
            <p className="text-sm text-[#BEB1B0] mt-1.5">
              {ui.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline whitespace-nowrap"
          >
            {ui.home.viewFullDirectory}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {CATEGORY_ICONS.map(({ category, Icon }) => {
            const count = categoryCounts[category];
            return (
              <Link
                key={category}
                to={`/schemes?category=${encodeURIComponent(category)}`}
                className="group bg-[#21191C]/90 backdrop-blur-sm rounded-xl border border-[#3A292D] p-4 transition-all duration-200 shadow-[0_8px_24px_rgba(8,5,7,0.4)] hover:border-[#D99591]/65 hover:shadow-[0_12px_32px_rgba(168,117,117,0.18)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[#191416] border border-[#3A292D] text-[#D99591] flex items-center justify-center group-hover:bg-[#E9B5AE] group-hover:text-[#100D0F] group-hover:border-[#E9B5AE] transition-colors duration-200">
                      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </div>
                    {typeof count === 'number' && (
                      <span className="text-xs font-semibold text-[#D99591] tabular-nums">
                        {count}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-[#F7F1F0] leading-snug">
                    {ui.categories[category]}
                  </h3>
                  <p className="text-xs text-[#BEB1B0] mt-1 leading-relaxed">
                    {ui.categorySubtitles[category]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Built for Every Citizen - Visual Editorial Strip */}
      <section className="bg-[#191416] border-y border-[#3A292D] py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F7F1F0] tracking-tight">
              {ui.home.citizenStripTitle}
            </h2>
            <p className="text-sm text-[#BEB1B0] mt-2 leading-relaxed">
              {ui.home.citizenStripSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to={`/schemes?category=${encodeURIComponent('Education and scholarships')}`}
              className="group rounded-xl overflow-hidden border border-[#3A292D] hover:border-[#D99591]/65 bg-[#21191C]/90 backdrop-blur-sm flex flex-col transition-all duration-200 shadow-[0_10px_28px_rgba(8,5,7,0.42)] hover:shadow-[0_14px_34px_rgba(168,117,117,0.18)]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#100D0F]">
                <img
                  src="/src/assets/images/impact_education_india_1796534750428.jpg"
                  alt="Indian college students studying in a sunlit library"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#D99591]">
                  {ui.home.citizenCard1Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#F7F1F0] mt-1">
                  {ui.home.citizenCard1Title}
                </h3>
                <p className="text-sm text-[#BEB1B0] mt-1.5">
                  {ui.home.citizenCard1Desc}
                </p>
              </div>
            </Link>

            <Link
              to={`/schemes?category=${encodeURIComponent('Agriculture and farmers')}`}
              className="group rounded-xl overflow-hidden border border-[#3A292D] hover:border-[#D99591]/65 bg-[#21191C]/90 backdrop-blur-sm flex flex-col transition-all duration-200 shadow-[0_10px_28px_rgba(8,5,7,0.42)] hover:shadow-[0_14px_34px_rgba(168,117,117,0.18)]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#100D0F]">
                <img
                  src="/src/assets/images/impact_agriculture_india_1796534750379.jpg"
                  alt="Indian farmer standing in a terraced agricultural field at sunrise"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#D99591]">
                  {ui.home.citizenCard2Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#F7F1F0] mt-1">
                  {ui.home.citizenCard2Title}
                </h3>
                <p className="text-sm text-[#BEB1B0] mt-1.5">
                  {ui.home.citizenCard2Desc}
                </p>
              </div>
            </Link>

            <Link
              to={`/schemes?category=${encodeURIComponent('Women and child development')}`}
              className="group rounded-xl overflow-hidden border border-[#3A292D] hover:border-[#D99591]/65 bg-[#21191C]/90 backdrop-blur-sm flex flex-col transition-all duration-200 shadow-[0_10px_28px_rgba(8,5,7,0.42)] hover:shadow-[0_14px_34px_rgba(168,117,117,0.18)]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#100D0F]">
                <img
                  src="/src/assets/images/impact_women_enterprise_1796534751987.jpg"
                  alt="Indian woman entrepreneur working in her sunlit tailoring and handicraft studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-[#D99591]">
                  {ui.home.citizenCard3Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#F7F1F0] mt-1">
                  {ui.home.citizenCard3Title}
                </h3>
                <p className="text-sm text-[#BEB1B0] mt-1.5">
                  {ui.home.citizenCard3Desc}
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F7F1F0] tracking-tight">
              {ui.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#BEB1B0] mt-1.5">
              {ui.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline whitespace-nowrap"
          >
            {ui.home.exploreAllSchemes}
          </Link>
        </div>

        {loadingSchemes ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-xl bg-[#21191C] border border-[#3A292D] p-6 animate-pulse"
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
      <section className="bg-[#191416] border-y border-[#3A292D] text-[#F7F1F0] py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F7F1F0]">
              {ui.home.howItWorksTitle}
            </h2>
            <p className="text-sm text-[#BEB1B0] mt-2">{ui.home.howItWorksSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#21191C]/90 backdrop-blur-sm border border-[#3A292D] p-6 shadow-[0_8px_24px_rgba(8,5,7,0.4)] hover:border-[#D99591]/55 transition-colors duration-200">
              <p className="text-xs font-mono font-semibold text-[#D99591] mb-3">01</p>
              <h3 className="text-lg font-semibold text-[#F7F1F0] mb-2">
                {ui.home.step1Title}
              </h3>
              <p className="text-sm text-[#BEB1B0] leading-relaxed">{ui.home.step1Desc}</p>
            </div>

            <div className="rounded-xl bg-[#21191C]/90 backdrop-blur-sm border border-[#3A292D] p-6 shadow-[0_8px_24px_rgba(8,5,7,0.4)] hover:border-[#D99591]/55 transition-colors duration-200">
              <p className="text-xs font-mono font-semibold text-[#D99591] mb-3">02</p>
              <h3 className="text-lg font-semibold text-[#F7F1F0] mb-2">
                {ui.home.step2Title}
              </h3>
              <p className="text-sm text-[#BEB1B0] leading-relaxed">{ui.home.step2Desc}</p>
            </div>

            <div className="rounded-xl bg-[#21191C]/90 backdrop-blur-sm border border-[#3A292D] p-6 shadow-[0_8px_24px_rgba(8,5,7,0.4)] hover:border-[#D99591]/55 transition-colors duration-200">
              <p className="text-xs font-mono font-semibold text-[#D99591] mb-3">03</p>
              <h3 className="text-lg font-semibold text-[#F7F1F0] mb-2">
                {ui.home.step3Title}
              </h3>
              <p className="text-sm text-[#BEB1B0] leading-relaxed">{ui.home.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Interactive Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#21191C]/90 backdrop-blur-sm rounded-2xl border border-[#3A292D] shadow-[0_14px_38px_rgba(8,5,7,0.48)] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D99591] mb-2">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>{ui.home.aiPreviewTag}</span>
              </div>
              <h2 className="text-2xl font-bold text-[#F7F1F0] tracking-tight mb-3">
                {ui.home.aiPreviewTitle}
              </h2>
              <p className="text-sm text-[#BEB1B0] leading-relaxed mb-5">
                {ui.home.aiPreviewSubtitlePrefix}{' '}
                <strong className="text-[#F7F1F0]">{language}</strong>{' '}
                {ui.home.aiPreviewSubtitleSuffix}
              </p>

              <div className="space-y-2.5 mb-6">
                {ui.home.aiPreviewQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleRunPreview(q)}
                    className={`w-full text-start px-4 py-3 rounded-lg border text-sm transition-all duration-200 cursor-pointer ${
                      previewPrompt === q && previewResponse
                        ? 'bg-[#352126]/65 border-[#D99591] text-[#F7F1F0] font-medium shadow-[0_0_16px_rgba(217,149,145,0.14)]'
                        : 'bg-[#191416] border-[#3A292D] text-[#BEB1B0] hover:border-[#D99591]/60 hover:text-[#F7F1F0]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] transition-colors whitespace-nowrap"
                >
                  {ui.home.openFullAssistant}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  to="/simplifier"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#191416] border border-[#3A292D] text-[#F7F1F0] hover:border-[#D99591]/60 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 text-[#D99591]" aria-hidden="true" />
                  {ui.home.simplifyNoticeCta}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#191416] rounded-xl border border-[#3A292D] p-6 min-h-[260px]">
              {previewLoading ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-[#F7F1F0]">
                    {ui.home.previewLoadingPrefix} {language}...
                  </p>
                  <p className="text-xs text-[#BEB1B0] mt-1">
                    {ui.home.previewLoadingNote}
                  </p>
                </div>
              ) : previewError ? (
                <div className="rounded-lg bg-[#251218] border border-rose-400/40 p-4 text-sm text-rose-200">
                  {previewError}
                </div>
              ) : previewResponse ? (
                <StructuredAiPanel data={previewResponse} />
              ) : (
                <div className="py-8">
                  <p className="text-sm font-semibold text-[#F7F1F0] mb-2">
                    {ui.home.previewEmptyTitle}
                  </p>
                  <p className="text-sm text-[#BEB1B0] leading-relaxed mb-4">
                    {ui.home.previewEmptyDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRunPreview(ui.home.aiPreviewQuestions[0])}
                    className="px-4 py-2 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {ui.home.runSampleQuery}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust and Official Source Information */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-xl bg-[#21191C]/90 backdrop-blur-sm border border-[#3A292D] shadow-[0_10px_28px_rgba(8,5,7,0.42)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D99591] mb-2">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{ui.home.trustTag}</span>
            </div>
            <h2 className="text-xl font-bold text-[#F7F1F0]">{ui.home.trustTitle}</h2>
            <p className="text-sm text-[#BEB1B0] mt-2 leading-relaxed">
              {ui.home.trustDescPrefix}{' '}
              <SafeExternalLink
                href="https://www.myscheme.gov.in/"
                className="font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline"
              >
                {ui.footer.portalMyScheme}
              </SafeExternalLink>
              {ui.home.trustDescMiddle}{' '}
              <SafeExternalLink
                href="https://scholarships.gov.in/"
                className="font-semibold text-[#D99591] hover:text-[#E9B5AE] hover:underline"
              >
                {ui.footer.portalNsp}
              </SafeExternalLink>
              {ui.home.trustDescSuffix}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/eligibility"
              className="px-4 py-2.5 rounded-lg bg-[#E9B5AE] hover:bg-[#D99591] text-[#100D0F] text-sm font-semibold shadow-[0_4px_16px_rgba(217,149,145,0.2)] transition-colors whitespace-nowrap"
            >
              {ui.home.trustCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
