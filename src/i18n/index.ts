import {
  AVAILABLE_LOCALES,
  DEFAULT_LOCALE,
  dictionaries,
  isLocaleCode,
  type LocaleCode,
} from "./locales";
import type {
  EffectiveLanguage,
  TranslationKey,
  TranslationParams,
  Translations,
} from "../types";

export { AVAILABLE_LOCALES, DEFAULT_LOCALE, isLocaleCode };
export type { LocaleCode };

const fallbackDictionary: Partial<Translations> = dictionaries[DEFAULT_LOCALE];
const dictionariesByLocale = dictionaries as unknown as Record<
  LocaleCode,
  Partial<Translations>
>;

const attributeBindings = [
  ["data-i18n-label", "aria-label"],
  ["data-i18n-title", "title"],
  ["data-i18n-valuetext", "aria-valuetext"],
  ["data-i18n-placeholder", "placeholder"],
] as const;

function isTranslationKey(value: string | undefined): value is TranslationKey {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(fallbackDictionary, value)
  );
}

/**
 * Translate a key with optional `{placeholder}` interpolation. Missing keys and
 * unknown locales fall back to the English source language (`en-US`).
 */
export function t(
  key: TranslationKey,
  params?: TranslationParams,
  language?: EffectiveLanguage,
): string {
  const dictionary =
    language && isLocaleCode(language)
      ? dictionariesByLocale[language]
      : undefined;
  const template = dictionary?.[key] ?? fallbackDictionary[key] ?? String(key);

  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

/** Re-translate static markup without recreating DOM nodes or event listeners. */
export function applyTranslations(
  root: ParentNode,
  language: EffectiveLanguage = DEFAULT_LOCALE,
): void {
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (isTranslationKey(key))
      element.textContent = t(key, undefined, language);
  });

  attributeBindings.forEach(([dataAttribute, domAttribute]) => {
    root
      .querySelectorAll<HTMLElement>(`[${dataAttribute}]`)
      .forEach((element) => {
        const key = element.getAttribute(dataAttribute);
        if (key !== null && isTranslationKey(key)) {
          element.setAttribute(domAttribute, t(key, undefined, language));
        }
      });
  });
}
