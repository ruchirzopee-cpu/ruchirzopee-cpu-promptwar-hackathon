export type TextDirection = 'ltr' | 'rtl';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  dir: TextDirection;
  mvpCore?: boolean;
}

/**
 * English plus all 22 Scheduled Languages of India (Eighth Schedule).
 * MVP core UI translations are bundled for English, Hindi, and Marathi,
 * with extensible dynamic AI translation for all 23 languages.
 */
export const INDIAN_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', mvpCore: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', mvpCore: true },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr', mvpCore: true },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', dir: 'ltr' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', dir: 'ltr' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर / كٲشُر', dir: 'ltr' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', dir: 'ltr' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr' },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', dir: 'ltr' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr' },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', dir: 'ltr' },
  { code: 'sd', name: 'Sindhi', nativeName: 'सिंधी / سنڌي', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
];

export function getLanguageOption(languageName?: string): LanguageOption {
  if (!languageName) return INDIAN_LANGUAGES[0];
  return (
    INDIAN_LANGUAGES.find(
      (l) => l.name.toLowerCase() === languageName.toLowerCase()
    ) || INDIAN_LANGUAGES[0]
  );
}

export function getLanguageDirection(languageName?: string): TextDirection {
  return getLanguageOption(languageName).dir;
}
