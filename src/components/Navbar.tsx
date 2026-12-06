import { Globe, Landmark, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { INDIAN_LANGUAGES } from '../utils/languages';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, setLanguage, ui } = useLanguage();

  const navItems = [
    { to: '/', label: ui.nav.home },
    { to: '/schemes', label: ui.nav.explore },
    { to: '/eligibility', label: ui.nav.eligibility },
    { to: '/assistant', label: ui.nav.assistant },
    { to: '/simplifier', label: ui.nav.simplifier },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#142B3B]/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[#0C1B29] whitespace-nowrap shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-8 h-8 rounded-lg bg-[#142B3B] text-white inline-flex items-center justify-center shrink-0">
            <Landmark className="w-4 h-4 text-[#D9F0EB]" aria-hidden="true" />
          </span>
            <span>{ui.common.brandName}</span>
          </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#273642]"
        >
          {navItems.map((item) => (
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

        {/* Zone 3: Language Selector + Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#142B3B]/18 bg-[#F7F5EF] px-2.5 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#12736B] shrink-0" aria-hidden="true" />
            <label htmlFor="navbar-language-select" className="sr-only">
              {ui.nav.selectLanguage}
            </label>
            <select
              id="navbar-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#0C1B29] focus:outline-none cursor-pointer max-w-[140px]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name === lang.nativeName
                    ? lang.name
                    : `${lang.nativeName} (${lang.name})`}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#142B3B]/15 text-[#0C1B29] hover:bg-[#F7F5EF] transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? ui.nav.closeMenu : ui.nav.openMenu}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#142B3B]/10 bg-white px-4 py-3 space-y-2">
          {navItems.map((item) => (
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
          <div className="pt-2 border-t border-[#142B3B]/10">
            <label
              htmlFor="mobile-language-select"
              className="block text-xs font-semibold text-[#0C1B29] mb-1.5"
            >
              {ui.nav.languageLabel}
            </label>
            <select
              id="mobile-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name === lang.nativeName
                    ? lang.name
                    : `${lang.nativeName} (${lang.name})`}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
