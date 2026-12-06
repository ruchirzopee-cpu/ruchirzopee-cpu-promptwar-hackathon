import { Globe } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { INDIAN_LANGUAGES } from '../utils/languages';

export default function LanguageBar() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="bg-[#F0ECE1] border-b border-[#142B3B]/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#273642]">
        <p className="text-[#273642]/85">
          Your Benefits. Your Rights. Made Simple.{' '}
          <span aria-hidden="true">·</span>{' '}
          <span>Official scheme names and portal links remain preserved.</span>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-3.5 h-3.5 text-[#12736B]" aria-hidden="true" />
          <label htmlFor="global-language-select" className="font-medium text-[#0C1B29]">
            Language:
          </label>
          <select
            id="global-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-white border border-[#142B3B]/20 rounded-md px-2.5 py-1 text-xs font-medium text-[#0C1B29] focus:outline-none focus:border-[#168C83]"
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
    </div>
  );
}
