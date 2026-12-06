import {
  getTranslationBundle,
  TRANSLATIONS_BY_CODE,
  TRANSLATIONS_BY_NAME,
  type TranslationBundle,
} from '../locales';

export type UiStrings = TranslationBundle;

export { TRANSLATIONS_BY_NAME, TRANSLATIONS_BY_CODE, getTranslationBundle };

export function getUiStrings(languageNameOrCode: string): UiStrings {
  return getTranslationBundle(languageNameOrCode);
}
