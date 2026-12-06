import { CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SchemeCard from '../components/SchemeCard';
import { fetchSchemesPaginated } from '../services/api';
import type { SchemeRecord } from '../types/scheme';
import {
  INDIAN_STATES_AND_UTS,
  SCHEME_CATEGORIES,
  TARGET_AUDIENCE_FILTERS,
} from '../utils/constants';

const PAGE_SIZE = 6;

export default function ExploreSchemesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [governmentLevel, setGovernmentLevel] = useState(
    searchParams.get('level') || 'All'
  );
  const [targetAudience, setTargetAudience] = useState(
    searchParams.get('audience') || 'All'
  );
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');

  const [page, setPage] = useState(1);
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    if (paramCat && paramCat !== category) setCategory(paramCat);
    if (paramSearch !== null && paramSearch !== search) setSearch(paramSearch);
  }, [searchParams]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, category, governmentLevel, targetAudience, stateFilter]);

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
        page,
        limit: PAGE_SIZE,
      })
        .then((res) => {
          if (!active) return;
          setSchemes((prev) => (isInitialPage ? res.schemes : [...prev, ...res.schemes]));
          setTotal(res.total);
          setHasMore(res.hasMore);
          setLoading(false);
          setLoadingMore(false);
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : 'Unable to load schemes.');
          setLoading(false);
          setLoadingMore(false);
        });
    }, isInitialPage ? 150 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, governmentLevel, targetAudience, stateFilter, page, reloadTick]);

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
    setPage(1);
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters = Boolean(
    search ||
      category !== 'All' ||
      governmentLevel !== 'All' ||
      targetAudience !== 'All' ||
      stateFilter !== 'All'
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
          Explore Government Schemes
        </h1>
        <p className="text-sm sm:text-base text-[#273642] mt-2 max-w-2xl">
          Search verified Central and State welfare programmes by keyword, category, government level, target beneficiaries, or state.
        </p>
      </div>

      {/* Verification & Source Clarity Banner */}
      <div className="rounded-xl bg-[#D9F0EB]/60 border border-[#168C83]/25 px-4 py-3 mb-6 flex items-start gap-2.5 text-xs sm:text-sm text-[#0C1B29]">
        <CheckCircle2 className="w-4 h-4 text-[#12736B] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Verified Official Records:</strong> Every scheme listed as Verified includes an official government source URL and last-verified date. Any unverified or demonstration records are explicitly marked and excluded from eligibility recommendations.
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-xl border border-[#142B3B]/12 p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="md:col-span-4 relative">
            <Search
              className="w-4 h-4 text-[#273642]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or keyword..."
              aria-label="Search schemes by name or keyword"
              className="w-full h-11 pl-10 pr-9 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#273642]/60 hover:text-[#0C1B29] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Government Level */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by Central or State government"
              value={governmentLevel}
              onChange={(e) => setGovernmentLevel(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">Central & State (All)</option>
              <option value="Central">Central Government</option>
              <option value="State">State Government</option>
            </select>
          </div>

          {/* Target Audience */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by target audience"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              {TARGET_AUDIENCE_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* State / UT */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">All States</option>
              {INDIAN_STATES_AND_UTS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#142B3B]/10">
          {['All', ...SCHEME_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#142B3B] text-white'
                    : 'bg-[#F7F5EF] text-[#273642] hover:bg-[#D9F0EB]/60 hover:text-[#0C1B29]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between gap-4 mb-5 text-xs text-[#273642]/80">
        <p className="tabular-nums">
          Showing <strong className="text-[#0C1B29]">{schemes.length}</strong> of{' '}
          <strong className="text-[#0C1B29]">{total}</strong> scheme
          {total === 1 ? '' : 's'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12736B] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Filters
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
            Retry Loading
          </button>
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#142B3B]/12 p-10 text-center">
          <h2 className="text-lg font-semibold text-[#0C1B29]">
            No matching schemes found
          </h2>
          <p className="text-sm text-[#273642] mt-1.5 max-w-md mx-auto">
            Try clearing your search keyword or adjusting the category, government level, or target audience filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-[#142B3B] text-white text-sm font-semibold hover:bg-[#0C1B29] cursor-pointer"
          >
            Reset All Filters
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
                  ? 'Loading more schemes...'
                  : `Load More Schemes (${total - schemes.length} remaining)`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
