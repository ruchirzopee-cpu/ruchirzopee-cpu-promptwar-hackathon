export type TextDirection = 'ltr' | 'rtl';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  dir: TextDirection;
  fullUi: boolean;
}

/**
 * English plus all 22 Scheduled Languages of India (Eighth Schedule).
 * Full UI translation bundles and dynamic AI multilingual guidance
 * are provided for all 23 languages, with RTL layout support for Urdu and Kashmiri.
 */
export const INDIAN_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', fullUi: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', fullUi: true },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr', fullUi: true },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr', fullUi: true },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', fullUi: true },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', dir: 'ltr', fullUi: true },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', dir: 'ltr', fullUi: true },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr', fullUi: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', fullUi: true },
  { code: 'ks', name: 'Kashmiri', nativeName: 'کٲشُر / कॉशुर', dir: 'rtl', fullUi: true },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr', fullUi: true },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', dir: 'ltr', fullUi: true },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', fullUi: true },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন', dir: 'ltr', fullUi: true },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', fullUi: true },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr', fullUi: true },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr', fullUi: true },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr', fullUi: true },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', dir: 'ltr', fullUi: true },
  { code: 'sd', name: 'Sindhi', nativeName: 'सिंधी / سنڌي', dir: 'ltr', fullUi: true },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', fullUi: true },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', fullUi: true },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', fullUi: true },
];

export function getLanguageOption(languageNameOrCode?: string): LanguageOption {
  if (!languageNameOrCode) return INDIAN_LANGUAGES[0];
  const normalized = languageNameOrCode.trim().toLowerCase();
  return (
    INDIAN_LANGUAGES.find(
      (l) => l.name.toLowerCase() === normalized || l.code.toLowerCase() === normalized
    ) || INDIAN_LANGUAGES[0]
  );
}

export function getLanguageDirection(languageNameOrCode?: string): TextDirection {
  return getLanguageOption(languageNameOrCode).dir;
}

export function isRtlLanguage(languageNameOrCode?: string): boolean {
  return getLanguageDirection(languageNameOrCode) === 'rtl';
}
