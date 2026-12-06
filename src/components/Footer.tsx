import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import SafeExternalLink from './SafeExternalLink';

export default function Footer() {
  const { ui } = useLanguage();

  return (
    <footer className="bg-[#191416] text-[#BEB1B0] border-t border-[#3A292D] mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#3A292D]">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-[#F7F1F0] tracking-tight">
              {ui.common.brandName}
            </p>
            <p className="text-sm text-[#BEB1B0] mt-2 max-w-md leading-relaxed">
              {ui.footer.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#D99591] mb-3">
              {ui.footer.platformHeading}
            </p>
            <ul className="space-y-2 text-sm text-[#BEB1B0]">
              <li>
                <Link to="/schemes" className="hover:text-[#E9B5AE] transition-colors">
                  {ui.footer.linkExplore}
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="hover:text-[#E9B5AE] transition-colors">
                  {ui.footer.linkEligibility}
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-[#E9B5AE] transition-colors">
                  {ui.footer.linkAssistant}
                </Link>
              </li>
              <li>
                <Link to="/simplifier" className="hover:text-[#E9B5AE] transition-colors">
                  {ui.footer.linkSimplifier}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#D99591] mb-3">
              {ui.footer.officialPortalsHeading}
            </p>
            <ul className="space-y-2 text-sm text-[#BEB1B0]">
              <li>
                <SafeExternalLink
                  href="https://www.myscheme.gov.in/"
                  className="hover:text-[#E9B5AE] transition-colors"
                >
                  {ui.footer.portalMyScheme}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://scholarships.gov.in/"
                  className="hover:text-[#E9B5AE] transition-colors"
                >
                  {ui.footer.portalNsp}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://www.india.gov.in/"
                  className="hover:text-[#E9B5AE] transition-colors"
                >
                  {ui.footer.portalIndia}
                </SafeExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#BEB1B0]/85">
          <p>{ui.footer.disclaimer}</p>
          <p className="whitespace-nowrap shrink-0 tabular-nums text-[#E9B5AE]">
            {ui.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
