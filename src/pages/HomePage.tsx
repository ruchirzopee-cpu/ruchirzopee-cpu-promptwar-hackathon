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
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#142B3B]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#12736B] tracking-wide mb-3 tabular-nums">
                {ui.home.kicker}
                {totalDirectoryCount > 0 ? ` · ${totalDirectoryCount} Verified Schemes` : ''}
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-bold text-[#0C1B29] leading-[1.12] tracking-tight mb-4">
                {ui.home.title}
              </h1>

              <p className="text-base sm:text-lg text-[#273642] leading-relaxed mb-6 max-w-xl">
                {ui.home.subtitle}
              </p>

              {/* Prominent AI-Powered Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 mb-5 p-1.5 rounded-xl bg-[#F7F5EF] border border-[#142B3B]/18 shadow-[0_2px_10px_rgba(12,27,41,0.04)]"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#12736B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={ui.home.searchPlaceholder}
                    aria-label={ui.home.searchAriaLabel}
                    className="w-full h-12 ps-10 pe-4 rounded-lg bg-white border border-transparent text-sm text-[#0C1B29] placeholder:text-[#273642]/55 focus:border-[#168C83] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-5 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {ui.home.searchButton}
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/eligibility"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  {ui.home.primaryCta}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9F0EB] hover:bg-[#c5e8e0] text-[#0C1B29] text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  {ui.home.secondaryCta}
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
                    <p className="text-sm font-semibold text-[#D9F0EB]">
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              {ui.home.categoriesTitle}
            </h2>
            <p className="text-sm text-[#273642] mt-1.5">
              {ui.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#12736B] hover:underline whitespace-nowrap"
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
                className="group bg-white rounded-xl border border-[#142B3B]/12 p-4 transition-all duration-150 hover:border-[#168C83] hover:shadow-[0_4px_14px_rgba(12,27,41,0.06)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[#D9F0EB] text-[#0C1B29] flex items-center justify-center group-hover:bg-[#12736B] group-hover:text-white transition-colors duration-150">
                      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </div>
                    {typeof count === 'number' && (
                      <span className="text-xs font-semibold text-[#12736B] tabular-nums">
                        {count}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-[#0C1B29] leading-snug">
                    {ui.categories[category]}
                  </h3>
                  <p className="text-xs text-[#273642]/80 mt-1 leading-relaxed">
                    {ui.categorySubtitles[category]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Built for Every Citizen - Visual Editorial Strip */}
      <section className="bg-white border-y border-[#142B3B]/10 py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              {ui.home.citizenStripTitle}
            </h2>
            <p className="text-sm text-[#273642] mt-2 leading-relaxed">
              {ui.home.citizenStripSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to={`/schemes?category=${encodeURIComponent('Education and scholarships')}`}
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
                <p className="text-xs font-semibold text-[#12736B]">
                  {ui.home.citizenCard1Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  {ui.home.citizenCard1Title}
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
                  {ui.home.citizenCard1Desc}
                </p>
              </div>
            </Link>

            <Link
              to={`/schemes?category=${encodeURIComponent('Agriculture and farmers')}`}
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
                <p className="text-xs font-semibold text-[#12736B]">
                  {ui.home.citizenCard2Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  {ui.home.citizenCard2Title}
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
                  {ui.home.citizenCard2Desc}
                </p>
              </div>
            </Link>

            <Link
              to={`/schemes?category=${encodeURIComponent('Women and child development')}`}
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
                <p className="text-xs font-semibold text-[#12736B]">
                  {ui.home.citizenCard3Tag}
                </p>
                <h3 className="text-lg font-semibold text-[#0C1B29] mt-1">
                  {ui.home.citizenCard3Title}
                </h3>
                <p className="text-sm text-[#273642] mt-1.5">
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0C1B29] tracking-tight">
              {ui.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#273642] mt-1.5">
              {ui.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/schemes"
            className="text-sm font-semibold text-[#12736B] hover:underline whitespace-nowrap"
          >
            {ui.home.exploreAllSchemes}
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
              {ui.home.howItWorksTitle}
            </h2>
            <p className="text-sm text-white/80 mt-2">{ui.home.howItWorksSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">01</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                {ui.home.step1Title}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">{ui.home.step1Desc}</p>
            </div>

            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">02</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                {ui.home.step2Title}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">{ui.home.step2Desc}</p>
            </div>

            <div className="rounded-xl bg-[#0C1B29] border border-white/10 p-6">
              <p className="text-xs font-mono text-[#D9F0EB] mb-3">03</p>
              <h3 className="text-lg font-semibold text-white mb-2">
                {ui.home.step3Title}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">{ui.home.step3Desc}</p>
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
                <span>{ui.home.aiPreviewTag}</span>
              </div>
              <h2 className="text-2xl font-bold text-[#0C1B29] tracking-tight mb-3">
                {ui.home.aiPreviewTitle}
              </h2>
              <p className="text-sm text-[#273642] leading-relaxed mb-5">
                {ui.home.aiPreviewSubtitlePrefix} <strong>{language}</strong>{' '}
                {ui.home.aiPreviewSubtitleSuffix}
              </p>

              <div className="space-y-2.5 mb-6">
                {ui.home.aiPreviewQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleRunPreview(q)}
                    className={`w-full text-start px-4 py-3 rounded-lg border text-sm transition-colors duration-150 cursor-pointer ${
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
                  {ui.home.openFullAssistant}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  to="/simplifier"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#142B3B]/20 text-[#0C1B29] hover:bg-[#F7F5EF] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  {ui.home.simplifyNoticeCta}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F7F5EF] rounded-xl border border-[#142B3B]/10 p-6 min-h-[260px]">
              {previewLoading ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-[#0C1B29]">
                    {ui.home.previewLoadingPrefix} {language}...
                  </p>
                  <p className="text-xs text-[#273642]/75 mt-1">
                    {ui.home.previewLoadingNote}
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
                    {ui.home.previewEmptyTitle}
                  </p>
                  <p className="text-sm text-[#273642]/80 leading-relaxed mb-4">
                    {ui.home.previewEmptyDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRunPreview(ui.home.aiPreviewQuestions[0])}
                    className="px-4 py-2 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] text-white text-xs font-semibold transition-colors cursor-pointer"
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
        <div className="rounded-xl bg-white border border-[#142B3B]/12 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#12736B] mb-2">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{ui.home.trustTag}</span>
            </div>
            <h2 className="text-xl font-bold text-[#0C1B29]">{ui.home.trustTitle}</h2>
            <p className="text-sm text-[#273642] mt-2 leading-relaxed">
              {ui.home.trustDescPrefix}{' '}
              <SafeExternalLink
                href="https://www.myscheme.gov.in/"
                className="font-semibold text-[#12736B] hover:underline"
              >
                {ui.footer.portalMyScheme}
              </SafeExternalLink>
              {ui.home.trustDescMiddle}{' '}
              <SafeExternalLink
                href="https://scholarships.gov.in/"
                className="font-semibold text-[#12736B] hover:underline"
              >
                {ui.footer.portalNsp}
              </SafeExternalLink>
              {ui.home.trustDescSuffix}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/eligibility"
              className="px-4 py-2.5 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {ui.home.trustCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
