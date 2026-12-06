import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getUiStrings, type UiStrings } from '../utils/i18n';
import { getLanguageOption, type TextDirection } from '../utils/languages';

interface LanguageContextValue {
  language: string;
  setLanguage: (lang: string) => void;
  localeCode: string;
  direction: TextDirection;
  ui: UiStrings;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('schemesaathi_language');
      return saved || 'English';
    } catch {
      return 'English';
    }
  });

  const option = getLanguageOption(language);
  const ui = getUiStrings(option.name);

  function setLanguage(next: string) {
    const resolved = getLanguageOption(next).name;
    setLanguageState(resolved);
    try {
      window.localStorage.setItem('schemesaathi_language', resolved);
    } catch {
      // ignore storage errors in restricted iframes
    }
  }

  useEffect(() => {
    document.documentElement.lang = option.code;
    document.documentElement.dir = option.dir;
  }, [option.code, option.dir]);

  return (
    <LanguageContext.Provider
      value={{
        language: option.name,
        setLanguage,
        localeCode: option.code,
        direction: option.dir,
        ui,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
