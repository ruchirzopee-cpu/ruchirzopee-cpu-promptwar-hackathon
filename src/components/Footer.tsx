import { Link } from 'react-router-dom';
import SafeExternalLink from './SafeExternalLink';

export default function Footer() {
  return (
    <footer className="bg-[#0C1B29] text-white/85 border-t border-white/10 mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-white tracking-tight">SchemeSaathi</p>
            <p className="text-sm text-white/75 mt-2 max-w-md leading-relaxed">
              Your Benefits. Your Rights. Made Simple. An informational citizen platform simplifying verified Indian government welfare schemes across 22 scheduled Indian languages and English.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-white mb-3">Platform</p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/schemes" className="hover:text-white transition-colors">
                  Explore Schemes
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="hover:text-white transition-colors">
                  Eligibility Finder
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-white transition-colors">
                  AI Scheme Assistant
                </Link>
              </li>
              <li>
                <Link to="/simplifier" className="hover:text-white transition-colors">
                  Document Simplifier
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-white mb-3">Official Portals</p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <SafeExternalLink
                  href="https://www.myscheme.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  myScheme.gov.in
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://scholarships.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  National Scholarship Portal
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://www.india.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  National Portal of India
                </SafeExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/65">
          <p>
            SchemeSaathi is an independent informational tool and is not an official government portal. Final eligibility decisions rest solely with the concerned government authority.
          </p>
          <p className="whitespace-nowrap shrink-0 tabular-nums">
            SchemeSaathi · 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
