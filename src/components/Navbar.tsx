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
    <header className="sticky top-0 z-40 bg-[#100D0F]/88 backdrop-blur-md border-b border-[#3A292D] shadow-[0_6px_24px_rgba(8,5,7,0.5)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#F7F1F0] whitespace-nowrap shrink-0 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-8 h-8 rounded-lg bg-[#21191C] border border-[#D99591]/35 text-[#D99591] inline-flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(217,149,145,0.14)] group-hover:border-[#E9B5AE]/70 transition-colors duration-200">
            <Landmark className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>{ui.common.brandName}</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#BEB1B0]"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#E9B5AE] border-[#D99591] font-semibold'
                    : 'text-[#BEB1B0] border-transparent hover:text-[#F7F1F0] hover:border-[#3A292D]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Selector + Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#3A292D] bg-[#191416] px-2.5 py-1.5 hover:border-[#D99591]/60 hover:shadow-[0_0_14px_rgba(217,149,145,0.12)] transition-all duration-200">
            <Globe className="w-3.5 h-3.5 text-[#D99591] shrink-0" aria-hidden="true" />
            <label htmlFor="navbar-language-select" className="sr-only">
              {ui.nav.selectLanguage}
            </label>
            <select
              id="navbar-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#F7F1F0] focus:outline-none cursor-pointer max-w-[140px]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#21191C] text-[#F7F1F0]">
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
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#3A292D] bg-[#21191C] text-[#F7F1F0] hover:border-[#D99591]/60 transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? ui.nav.closeMenu : ui.nav.openMenu}
          >
            {mobileOpen ? (
              <X className="w-5 h-5 text-[#D99591]" />
            ) : (
              <Menu className="w-5 h-5 text-[#D99591]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#3A292D] bg-[#100D0F] px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#21191C] text-[#E9B5AE] border border-[#D99591]/40 font-semibold'
                    : 'text-[#BEB1B0] hover:bg-[#191416] hover:text-[#F7F1F0]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#3A292D]">
            <label
              htmlFor="mobile-language-select"
              className="block text-xs font-semibold text-[#F7F1F0] mb-1.5"
            >
              {ui.nav.languageLabel}
            </label>
            <select
              id="mobile-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#191416] border border-[#3A292D] text-sm text-[#F7F1F0]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#21191C] text-[#F7F1F0]">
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
