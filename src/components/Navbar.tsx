import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/schemes', label: 'Schemes' },
  { to: '/eligibility', label: 'Eligibility' },
  { to: '/assistant', label: 'AI Assistant' },
  { to: '/simplifier', label: 'Simplifier' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#142B3B]/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-[#0C1B29] whitespace-nowrap shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          SchemeSaathi
        </Link>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#273642]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#0C1B29] border-[#168C83] font-semibold'
                    : 'text-[#273642] border-transparent hover:text-[#0C1B29] hover:border-[#142B3B]/25'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/eligibility"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#142B3B] hover:bg-[#0C1B29] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Find My Benefits
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#142B3B]/15 text-[#0C1B29] hover:bg-[#F7F5EF] transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#142B3B]/10 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#D9F0EB]/60 text-[#0C1B29] font-semibold'
                    : 'text-[#273642] hover:bg-[#F7F5EF]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <Link
              to="/eligibility"
              onClick={() => setMobileOpen(false)}
              className="block text-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#142B3B] hover:bg-[#0C1B29] rounded-lg"
            >
              Find My Benefits
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
