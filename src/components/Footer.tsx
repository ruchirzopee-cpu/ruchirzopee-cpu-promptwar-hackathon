import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import SafeExternalLink from './SafeExternalLink';

export default function Footer() {
  const { ui } = useLanguage();

  return (
    <footer className="bg-[#0B1D2B] text-[#A9BDCE] border-t border-[#29465B] mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#29465B]">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-[#F4F7FA] tracking-tight">
              {ui.common.brandName}
            </p>
            <p className="text-sm text-[#A9BDCE] mt-2 max-w-md leading-relaxed">
              {ui.footer.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#83B9E8] mb-3">
              {ui.footer.platformHeading}
            </p>
            <ul className="space-y-2 text-sm text-[#A9BDCE]">
              <li>
                <Link to="/schemes" className="hover:text-[#DCE6EF] transition-colors">
                  {ui.footer.linkExplore}
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="hover:text-[#DCE6EF] transition-colors">
                  {ui.footer.linkEligibility}
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-[#DCE6EF] transition-colors">
                  {ui.footer.linkAssistant}
                </Link>
              </li>
              <li>
                <Link to="/simplifier" className="hover:text-[#DCE6EF] transition-colors">
                  {ui.footer.linkSimplifier}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#83B9E8] mb-3">
              {ui.footer.officialPortalsHeading}
            </p>
            <ul className="space-y-2 text-sm text-[#A9BDCE]">
              <li>
                <SafeExternalLink
                  href="https://www.myscheme.gov.in/"
                  className="hover:text-[#DCE6EF] transition-colors"
                >
                  {ui.footer.portalMyScheme}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://scholarships.gov.in/"
                  className="hover:text-[#DCE6EF] transition-colors"
                >
                  {ui.footer.portalNsp}
                </SafeExternalLink>
              </li>
              <li>
                <SafeExternalLink
                  href="https://www.india.gov.in/"
                  className="hover:text-[#DCE6EF] transition-colors"
                >
                  {ui.footer.portalIndia}
                </SafeExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A9BDCE]/80">
          <p>{ui.footer.disclaimer}</p>
          <p className="whitespace-nowrap shrink-0 tabular-nums text-[#DCE6EF]">
            {ui.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
