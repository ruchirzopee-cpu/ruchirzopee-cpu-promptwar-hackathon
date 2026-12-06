import { ArrowUpDown, CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SchemeCard from '../components/SchemeCard';
import { useLanguage } from '../hooks/useLanguage';
import { fetchSchemesPaginated } from '../services/api';
import type { SchemeRecord } from '../types/scheme';
import {
  INDIAN_STATES_AND_UTS,
  SCHEME_CATEGORIES,
  SORT_OPTIONS,
  TARGET_AUDIENCE_FILTERS,
  normalizeCategoryParam,
} from '../utils/constants';

const PAGE_SIZE = 12;

export default function ExploreSchemesPage() {
  const { ui } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(() =>
    normalizeCategoryParam(searchParams.get('category'))
  );
  const [governmentLevel, setGovernmentLevel] = useState(
    searchParams.get('level') || 'All'
  );
  const [targetAudience, setTargetAudience] = useState(
    searchParams.get('audience') || 'All'
  );
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'name-asc');

  const [page, setPage] = useState(1);
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalDirectorySchemes, setTotalDirectorySchemes] = useState(0);
  const [totalActiveSchemes, setTotalActiveSchemes] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const rawCat = searchParams.get('category');
    const paramCat = rawCat ? normalizeCategoryParam(rawCat) : null;
    const paramSearch = searchParams.get('search');
    const paramState = searchParams.get('state');
    const paramLevel = searchParams.get('level');
    if (paramCat && paramCat !== category) setCategory(paramCat);
    if (paramSearch !== null && paramSearch !== search) setSearch(paramSearch);
    if (paramState && paramState !== stateFilter) setStateFilter(paramState);
    if (paramLevel && paramLevel !== governmentLevel) setGovernmentLevel(paramLevel);
  }, [searchParams]);

  // Reset to page 1 when filters or sort change
  useEffect(() => {
    setPage(1);
  }, [search, category, governmentLevel, targetAudience, stateFilter, statusFilter, sort]);

  useEffect(() => {
    let active = true;
    const isInitialPage = page === 1;
    if (isInitialPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError('');

    const timer = setTimeout(() => {
      fetchSchemesPaginated({
        search,
        category,
        governmentLevel,
        targetAudience,
        state: stateFilter,
        status: statusFilter,
        sort,
        page,
        limit: PAGE_SIZE,
      })
        .then((res) => {
          if (!active) return;
          setSchemes((prev) => (isInitialPage ? res.schemes : [...prev, ...res.schemes]));
          setTotal(res.total);
          if (typeof res.totalDirectorySchemes === 'number') {
            setTotalDirectorySchemes(res.totalDirectorySchemes);
          }
          if (typeof res.totalActiveSchemes === 'number') {
            setTotalActiveSchemes(res.totalActiveSchemes);
          }
          if (res.categoryCounts) {
            setCategoryCounts(res.categoryCounts);
          }
          setHasMore(res.hasMore);
          setLoading(false);
          setLoadingMore(false);
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : ui.explore.errorFallback);
          setLoading(false);
          setLoadingMore(false);
        });
    }, isInitialPage ? 120 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    search,
    category,
    governmentLevel,
    targetAudience,
    stateFilter,
    statusFilter,
    sort,
    page,
    reloadTick,
  ]);

  function handleCategorySelect(nextCat: string) {
    setCategory(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setGovernmentLevel('All');
    setTargetAudience('All');
    setStateFilter('All');
    setStatusFilter('All');
    setSort('name-asc');
    setPage(1);
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters = Boolean(
    search ||
      category !== 'All' ||
      governmentLevel !== 'All' ||
      targetAudience !== 'All' ||
      stateFilter !== 'All' ||
      statusFilter !== 'All'
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
            {ui.explore.title}
          </h1>
          <p className="text-sm sm:text-base text-[#273642] mt-2 max-w-2xl">
            {ui.explore.subtitle}
          </p>
        </div>

        {totalDirectorySchemes > 0 && (
          <div className="bg-white rounded-xl border border-[#142B3B]/12 px-4 py-3 shrink-0 tabular-nums">
            <p className="text-xs font-medium text-[#273642]/75">
              {ui.explore.totalAvailableLabel}
            </p>
            <p className="text-xl font-bold text-[#0C1B29]">
              {totalDirectorySchemes}{' '}
              <span className="text-xs font-medium text-[#12736B]">
                ({totalActiveSchemes} {ui.common.statusActive})
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Verification & Source Clarity Banner */}
      <div className="rounded-xl bg-[#D9F0EB]/60 border border-[#168C83]/25 px-4 py-3 mb-6 flex items-start gap-2.5 text-xs sm:text-sm text-[#0C1B29]">
        <CheckCircle2 className="w-4 h-4 text-[#12736B] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>{ui.explore.verifiedBannerTitle}</strong> {ui.explore.verifiedBannerDesc}
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-xl border border-[#142B3B]/12 p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="md:col-span-4 relative">
            <Search
              className="w-4 h-4 text-[#273642]/55 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.explore.searchPlaceholder}
              aria-label={ui.explore.searchAriaLabel}
              className="w-full h-11 ps-10 pe-9 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={ui.explore.clearSearchAria}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#273642]/60 hover:text-[#0C1B29] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Government Level (Central / State / UT) */}
          <div className="md:col-span-2">
            <select
              aria-label={ui.explore.levelAriaLabel}
              value={governmentLevel}
              onChange={(e) => setGovernmentLevel(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">{ui.explore.allLevels}</option>
              <option value="Central">{ui.common.centralGovernment}</option>
              <option value="State">{ui.common.stateGovernment}</option>
              <option value="UT">{ui.common.utGovernment}</option>
            </select>
          </div>

          {/* State / UT */}
          <div className="md:col-span-2">
            <select
              aria-label={ui.explore.stateAriaLabel}
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">{ui.explore.allStates}</option>
              {INDIAN_STATES_AND_UTS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Target Beneficiary */}
          <div className="md:col-span-2">
            <select
              aria-label={ui.explore.audienceAriaLabel}
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {TARGET_AUDIENCE_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {ui.audiences[opt.value as keyof typeof ui.audiences] || opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <ArrowUpDown
              className="w-3.5 h-3.5 text-[#273642]/55 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              aria-label={ui.explore.sortAriaLabel}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full h-11 ps-8 pe-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {ui.explore[opt.key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Segmented Tabs with Live Scheme Counts */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#142B3B]/10">
          {(['All', ...SCHEME_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            const catCount = categoryCounts[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#142B3B] text-white'
                    : 'bg-[#F7F5EF] text-[#273642] hover:bg-[#D9F0EB]/60 hover:text-[#0C1B29]'
                }`}
              >
                {ui.categories[cat]}
                {typeof catCount === 'number' ? ` (${catCount})` : ''}
              </button>
            );
          })}
        </div>

        {/* Status quick filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#142B3B]/8 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#273642]/75 font-medium">{ui.explore.statusFilterLabel}</span>
            {(
              [
                { value: 'All', label: ui.explore.statusAll },
                { value: 'active', label: ui.explore.statusActiveOnly },
                { value: 'discontinued', label: ui.explore.statusInactiveOnly },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                  statusFilter === opt.value
                    ? 'bg-[#12736B] text-white'
                    : 'bg-[#F7F5EF] text-[#273642] hover:bg-[#D9F0EB]/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between gap-4 mb-5 text-xs text-[#273642]/80">
        <p className="tabular-nums">
          {ui.explore.showingWord} <strong className="text-[#0C1B29]">{schemes.length}</strong>{' '}
          {ui.explore.ofWord} <strong className="text-[#0C1B29]">{total}</strong>{' '}
          {total === 1 ? ui.explore.schemeSingular : ui.explore.schemePlural}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12736B] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {ui.explore.resetFilters}
          </button>
        )}
      </div>

      {/* Results Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-64 rounded-xl bg-white border border-[#142B3B]/10 p-6 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-red-900">{error}</p>
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="px-4 py-2 rounded-lg bg-[#142B3B] text-white text-xs font-semibold hover:bg-[#0C1B29] whitespace-nowrap cursor-pointer"
          >
            {ui.explore.retryLoading}
          </button>
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#142B3B]/12 p-10 text-center">
          <h2 className="text-lg font-semibold text-[#0C1B29]">
            {ui.explore.emptyTitle}
          </h2>
          <p className="text-sm text-[#273642] mt-1.5 max-w-md mx-auto">
            {ui.explore.emptyDesc}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-[#142B3B] text-white text-sm font-semibold hover:bg-[#0C1B29] cursor-pointer"
          >
            {ui.explore.resetAllFilters}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#142B3B] hover:bg-[#0C1B29] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loadingMore
                  ? ui.explore.loadingMore
                  : `${ui.explore.loadMoreLabel} (${total - schemes.length} ${ui.explore.remainingWord})`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
