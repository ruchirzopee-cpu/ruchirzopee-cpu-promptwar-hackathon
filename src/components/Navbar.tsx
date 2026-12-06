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
    <header className="sticky top-0 z-40 bg-[#071522]/90 backdrop-blur-md border-b border-[#29465B] shadow-[0_6px_24px_rgba(2,10,18,0.45)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#F4F7FA] whitespace-nowrap shrink-0 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-8 h-8 rounded-lg bg-[#102D46] border border-[#83B9E8]/40 text-[#83B9E8] inline-flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(131,185,232,0.16)] group-hover:border-[#83B9E8]/75 transition-colors">
            <Landmark className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>{ui.common.brandName}</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#A9BDCE]"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#83B9E8] border-[#83B9E8] font-semibold'
                    : 'text-[#A9BDCE] border-transparent hover:text-[#DCE6EF] hover:border-[#29465B]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Selector + Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#29465B] bg-[#0B1D2B] px-2.5 py-1.5 hover:border-[#83B9E8]/60 hover:shadow-[0_0_14px_rgba(131,185,232,0.12)] transition-all">
            <Globe className="w-3.5 h-3.5 text-[#83B9E8] shrink-0" aria-hidden="true" />
            <label htmlFor="navbar-language-select" className="sr-only">
              {ui.nav.selectLanguage}
            </label>
            <select
              id="navbar-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#F4F7FA] focus:outline-none cursor-pointer max-w-[140px]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#102333] text-[#F4F7FA]">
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
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#29465B] bg-[#102333] text-[#F4F7FA] hover:border-[#83B9E8]/60 transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? ui.nav.closeMenu : ui.nav.openMenu}
          >
            {mobileOpen ? <X className="w-5 h-5 text-[#83B9E8]" /> : <Menu className="w-5 h-5 text-[#83B9E8]" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#29465B] bg-[#071522] px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#102D46] text-[#83B9E8] border border-[#83B9E8]/35 font-semibold'
                    : 'text-[#A9BDCE] hover:bg-[#102333] hover:text-[#F4F7FA]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#29465B]">
            <label
              htmlFor="mobile-language-select"
              className="block text-xs font-semibold text-[#F4F7FA] mb-1.5"
            >
              {ui.nav.languageLabel}
            </label>
            <select
              id="mobile-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0B1D2B] border border-[#29465B] text-sm text-[#F4F7FA]"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#102333] text-[#F4F7FA]">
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
