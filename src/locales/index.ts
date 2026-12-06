import as from './as';
import bn from './bn';
import brx from './brx';
import doi from './doi';
import en from './en';
import gu from './gu';
import hi from './hi';
import kn from './kn';
import kok from './kok';
import ks from './ks';
import mai from './mai';
import ml from './ml';
import mni from './mni';
import mr from './mr';
import ne from './ne';
import or from './or';
import pa from './pa';
import sa from './sa';
import sat from './sat';
import sd from './sd';
import ta from './ta';
import te from './te';
import type { TranslationBundle } from './types';
import ur from './ur';

export type { TranslationBundle } from './types';

export const TRANSLATIONS_BY_NAME: Record<string, TranslationBundle> = {
  English: en,
  Hindi: hi,
  Marathi: mr,
  Assamese: as,
  Bengali: bn,
  Bodo: brx,
  Dogri: doi,
  Gujarati: gu,
  Kannada: kn,
  Kashmiri: ks,
  Konkani: kok,
  Maithili: mai,
  Malayalam: ml,
  Manipuri: mni,
  Nepali: ne,
  Odia: or,
  Punjabi: pa,
  Sanskrit: sa,
  Santali: sat,
  Sindhi: sd,
  Tamil: ta,
  Telugu: te,
  Urdu: ur,
};

export const TRANSLATIONS_BY_CODE: Record<string, TranslationBundle> = {
  en,
  hi,
  mr,
  as,
  bn,
  brx,
  doi,
  gu,
  kn,
  ks,
  kok,
  mai,
  ml,
  mni,
  ne,
  or,
  pa,
  sa,
  sat,
  sd,
  ta,
  te,
  ur,
};

export const SUPPORTED_TRANSLATION_LANGUAGES = Object.keys(TRANSLATIONS_BY_NAME);

export function getTranslationBundle(languageNameOrCode?: string): TranslationBundle {
  if (!languageNameOrCode) return en;
  const trimmed = languageNameOrCode.trim();
  if (TRANSLATIONS_BY_NAME[trimmed]) {
    return TRANSLATIONS_BY_NAME[trimmed];
  }
  const lower = trimmed.toLowerCase();
  if (TRANSLATIONS_BY_CODE[lower]) {
    return TRANSLATIONS_BY_CODE[lower];
  }
  const byNameCaseInsensitive = Object.entries(TRANSLATIONS_BY_NAME).find(
    ([name]) => name.toLowerCase() === lower
  );
  return byNameCaseInsensitive ? byNameCaseInsensitive[1] : en;
}
