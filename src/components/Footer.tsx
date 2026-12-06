import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import SafeExternalLink from './SafeExternalLink';

export default function Footer() {
  const { ui } = useLanguage();

  return (
    <footer className="bg-[#0C1B29] text-white/85 border-t border-white/10 mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-white tracking-tight">
              {ui.common.brandName}
            </p>
            <p className="text-sm text-white/75 mt-2 max-w-md leading-relaxed">
              {ui.footer.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-white mb-3">
              {ui.footer.platformHeading}
            </p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/schemes" className="hover:text-white transition-colors">
                  {ui.footer.linkExplore}
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="hover:text-white transition-colors">
                  {ui.footer.linkEligibility}
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-white transition-colors">
                  {ui.footer.linkAssistant}
                </Link>
              </li>
              <li>
                <Link to="/simplifier" className="hover:text-white transition-colors">
                  {ui.footer.linkSimplifier}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-white mb-3">
              {ui.footer.officialPortalsHeading}
            </p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <SafeExternalLink
                  href="https://www.myscheme.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  {ui.footer.portalMyScheme}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://scholarships.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  {ui.footer.portalNsp}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://www.india.gov.in/"
                  className="hover:text-white transition-colors"
                >
                  {ui.footer.portalIndia}
                </SafeExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/65">
          <p>{ui.footer.disclaimer}</p>
          <p className="whitespace-nowrap shrink-0 tabular-nums">
            {ui.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
