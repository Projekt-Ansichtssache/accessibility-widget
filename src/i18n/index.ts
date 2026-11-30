import de from "./de-DE.json";
import en from "./en-US.json";
import type {
  EffectiveLanguage,
  TranslationKey,
  TranslationParams,
  Translations,
} from "../types";

const dictionaries: Record<EffectiveLanguage, Translations> = { de, en };

const attributeBindings = [
  ["data-i18n-label", "aria-label"],
  ["data-i18n-title", "title"],
  ["data-i18n-valuetext", "aria-valuetext"],
] as const;

function isTranslationKey(value: string | undefined): value is TranslationKey {
  return (
    typeof value === "string" && Object.prototype.hasOwnProperty.call(de, value)
  );
}

/** Translate a key with optional `{placeholder}` interpolation and German fallback. */
export function t(
  key: TranslationKey,
  params?: TranslationParams,
  language?: EffectiveLanguage,
): string {
  const dictionary = language ? dictionaries[language] : undefined;
  const template = dictionary?.[key] ?? dictionaries.de[key] ?? String(key);

  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

/** Re-translate static markup without recreating DOM nodes or event listeners. */
export function applyTranslations(
  root: ParentNode,
  language: EffectiveLanguage,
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
