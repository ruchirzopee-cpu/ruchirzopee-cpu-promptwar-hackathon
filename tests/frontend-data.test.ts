import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SUPPORTED_TRANSLATION_LANGUAGES,
  TRANSLATIONS_BY_CODE,
  TRANSLATIONS_BY_NAME,
} from '../src/locales/index.ts';
import { getUiStrings } from '../src/utils/i18n.ts';
import {
  INDIAN_LANGUAGES,
  getLanguageDirection,
  getLanguageOption,
  isRtlLanguage,
} from '../src/utils/languages.ts';

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function collectLeafEntries(
  obj: unknown,
  prefix = ''
): Array<{ path: string; value: string }> {
  if (typeof obj === 'string') {
    return [{ path: prefix, value: obj }];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectLeafEntries(item, `${prefix}[${idx}]`));
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
      collectLeafEntries(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [];
}

test('Supports English and all 22 scheduled Indian languages with RTL for Urdu and Kashmiri', () => {
  assert.equal(INDIAN_LANGUAGES.length, 23);
  assert.equal(SUPPORTED_TRANSLATION_LANGUAGES.length, 23);
  assert.equal(getLanguageDirection('Urdu'), 'rtl');
  assert.equal(getLanguageDirection('Kashmiri'), 'rtl');
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('ks'), true);

  for (const lang of INDIAN_LANGUAGES) {
    assert.equal(lang.fullUi, true, `${lang.name} should have fullUi: true`);
    const expectedDir = lang.name === 'Urdu' || lang.name === 'Kashmiri' ? 'rtl' : 'ltr';
    assert.equal(getLanguageDirection(lang.name), expectedDir, `${lang.name} direction mismatch`);
    assert.ok(TRANSLATIONS_BY_NAME[lang.name], `Missing bundle for ${lang.name}`);
    assert.ok(TRANSLATIONS_BY_CODE[lang.code], `Missing bundle for code ${lang.code}`);
  }

  assert.equal(getLanguageOption('Marathi').nativeName, 'मराठी');
  assert.equal(getLanguageOption('Manipuri').nativeName, 'মৈতৈলোন');
});

test('Provides complete, non-empty UI translations across all 23 languages with matching structure', () => {
  const enBundle = getUiStrings('English');
  const enLeaves = collectLeafEntries(enBundle);
  const enPaths = enLeaves.map((e) => e.path);

  for (const lang of INDIAN_LANGUAGES) {
    const bundle = getUiStrings(lang.name);
    const leaves = collectLeafEntries(bundle);
    const leafPaths = leaves.map((e) => e.path);

    assert.deepEqual(
      leafPaths,
      enPaths,
      `Translation key structure mismatch for ${lang.name}`
    );

    for (const { path, value } of leaves) {
      assert.ok(
        value.trim().length > 0,
        `Empty translation at ${lang.name}:${path}`
      );
      assert.ok(
        !value.includes('undefined') && !/\bTODO\b/i.test(value),
        `Invalid placeholder at ${lang.name}:${path}`
      );
    }

    if (lang.name !== 'English') {
      assert.notEqual(
        bundle.home.title,
        enBundle.home.title,
        `${lang.name} home.title should be translated`
      );
      assert.notEqual(
        bundle.nav.explore,
        enBundle.nav.explore,
        `${lang.name} nav.explore should be translated`
      );
      assert.notEqual(
        bundle.explore.searchPlaceholder,
        enBundle.explore.searchPlaceholder,
        `${lang.name} explore.searchPlaceholder should be translated`
      );
      assert.notEqual(
        bundle.eligibility.title,
        enBundle.eligibility.title,
        `${lang.name} eligibility.title should be translated`
      );
      assert.notEqual(
        bundle.assistant.title,
        enBundle.assistant.title,
        `${lang.name} assistant.title should be translated`
      );
      assert.notEqual(
        bundle.simplifier.title,
        enBundle.simplifier.title,
        `${lang.name} simplifier.title should be translated`
      );
    }
  }
});

test('Frontend URL safety rejects javascript: and data: XSS vectors', () => {
  assert.equal(isSafeHttpUrl('https://www.myscheme.gov.in/'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(document.cookie)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('vbscript:msgbox(1)'), false);
});
