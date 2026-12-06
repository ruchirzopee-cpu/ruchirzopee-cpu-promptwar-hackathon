import { Search, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SchemeCard from '../components/SchemeCard';
import { fetchSchemes } from '../services/api';
import type { SchemeRecord } from '../types/scheme';
import { INDIAN_STATES_AND_UTS, SCHEME_CATEGORIES } from '../utils/constants';

export default function ExploreSchemesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [governmentLevel, setGovernmentLevel] = useState(
    searchParams.get('level') || 'All'
  );
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');

  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    if (paramCat && paramCat !== category) setCategory(paramCat);
    if (paramSearch !== null && paramSearch !== search) setSearch(paramSearch);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      fetchSchemes({
        search,
        category,
        governmentLevel,
        state: stateFilter,
      })
        .then((list) => {
          if (active) {
            setSchemes(list);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (active) {
            setError(err instanceof Error ? err.message : 'Unable to load schemes.');
            setLoading(false);
          }
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, governmentLevel, stateFilter]);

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
    setStateFilter('All');
    setSearchParams({}, { replace: true });
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
          Explore Government Schemes
        </h1>
        <p className="text-sm sm:text-base text-[#273642] mt-2 max-w-2xl">
          Search verified Central and State welfare programmes. Every card lists its target audience, government classification, and verification status.
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-xl border border-[#142B3B]/12 p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="w-4 h-4 text-[#273642]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by scheme name, keyword, farmer, scholarship, housing..."
              aria-label="Search schemes directory"
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by government level"
              value={governmentLevel}
              onChange={(e) => setGovernmentLevel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">All Levels (Central & State)</option>
              <option value="Central">Central Government</option>
              <option value="State">State Government</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            >
              <option value="All">All States & UTs</option>
              {INDIAN_STATES_AND_UTS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#142B3B]/10">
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

      {/* Results Summary */}
      <div className="flex items-center justify-between gap-4 mb-5 text-xs text-[#273642]/80">
        <p className="tabular-nums">
          Showing <strong className="text-[#0C1B29]">{schemes.length}</strong> scheme
          {schemes.length === 1 ? '' : 's'}
        </p>
        {(search || category !== 'All' || governmentLevel !== 'All' || stateFilter !== 'All') && (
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

      {/* Results State */}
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
        <div className="rounded-xl bg-red-50 border border-red-200 p-6 text-sm text-red-900">
          {error}
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#142B3B]/12 p-10 text-center">
          <h2 className="text-lg font-semibold text-[#0C1B29]">No matching schemes found</h2>
          <p className="text-sm text-[#273642] mt-1.5 max-w-md mx-auto">
            Try clearing your search keyword or switching back to All Categories and All States.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
