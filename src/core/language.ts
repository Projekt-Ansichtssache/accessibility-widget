import {
  AVAILABLE_LOCALES,
  DEFAULT_LOCALE,
  type LocaleCode,
} from "../i18n/locales";
import type { EffectiveLanguage, Language } from "../types";

export interface LanguageOption {
  value: LocaleCode;
  label: string;
}

interface DisplayNames {
  of(code: string): string | undefined;
}

type DisplayNamesConstructor = new (
  locales: string[],
  options: { type: "language"; fallback: "code" },
) => DisplayNames;

/** Native language names used when `Intl.DisplayNames` is unavailable. */
const LANGUAGE_NAME_FALLBACKS: Record<string, string> = {
  ar: "العربية",
  bg: "Български",
  ca: "Català",
  cs: "Čeština",
  da: "Dansk",
  de: "Deutsch",
  el: "Ελληνικά",
  en: "English",
  es: "Español",
  et: "Eesti",
  fi: "Suomi",
  fr: "Français",
  he: "עברית",
  hi: "हिन्दी",
  hr: "Hrvatski",
  hu: "Magyar",
  id: "Bahasa Indonesia",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  lt: "Lietuvių",
  lv: "Latviešu",
  nl: "Nederlands",
  no: "Norsk",
  pl: "Polski",
  pt: "Português",
  ro: "Română",
  ru: "Русский",
  sk: "Slovenčina",
  sl: "Slovenščina",
  sr: "Српски",
  sv: "Svenska",
  th: "ไทย",
  tr: "Türkçe",
  uk: "Українська",
  vi: "Tiếng Việt",
  zh: "中文",
};

function normalizeTag(value: string): string {
  return value.split(";")[0]?.trim().replace(/_/g, "-") ?? "";
}

function primarySubtag(value: string): string {
  return normalizeTag(value).split("-")[0]?.toLowerCase() ?? "";
}

function findExactLocale(value: string): LocaleCode | null {
  const normalized = normalizeTag(value).toLowerCase();
  if (!normalized) return null;
  return (
    AVAILABLE_LOCALES.find((locale) => locale.toLowerCase() === normalized) ??
    null
  );
}

function findUniquePrefixLocale(value: string): LocaleCode | null {
  const normalized = normalizeTag(value).toLowerCase();
  if (!normalized) return null;
  const parts = normalized.split("-");

  // Prefer the longest unambiguous prefix (e.g. `zh-Hant` before `zh`).
  for (let length = parts.length; length >= 1; length -= 1) {
    const prefix = parts.slice(0, length).join("-");
    const matches = AVAILABLE_LOCALES.filter((locale) => {
      const candidate = locale.toLowerCase();
      return candidate === prefix || candidate.startsWith(`${prefix}-`);
    });
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) break;
  }

  return null;
}

function getBrowserLanguages(): string[] {
  const nav = globalThis.navigator;
  if (!nav) return [];
  return nav.languages?.length
    ? [...nav.languages]
    : nav.language
      ? [nav.language]
      : [];
}

/** Resolve a locale code by exact match, then by a unique language prefix. */
export function resolveLocale(value: string): LocaleCode | null {
  return findExactLocale(value) ?? findUniquePrefixLocale(value);
}

/** Normalise a persisted language value, including legacy `de`/`en` values. */
export function normalizeLanguage(value: unknown): Language {
  if (typeof value !== "string") return "auto";
  if (value.trim().toLowerCase() === "auto") return "auto";
  return resolveLocale(value) ?? "auto";
}

/**
 * Determine the active locale. A manual selection always wins. Browser
 * languages are checked for exact locale matches first; only then is a unique
 * language prefix used. Unknown languages fall back to `en-US`.
 */
export function detectLanguage(language: Language): EffectiveLanguage {
  if (language !== "auto") {
    const manual = resolveLocale(language);
    if (manual) return manual;
  }

  const browserLanguages = getBrowserLanguages()
    .map(normalizeTag)
    .filter(Boolean);

  for (const value of browserLanguages) {
    const exact = findExactLocale(value);
    if (exact) return exact;
  }

  for (const value of browserLanguages) {
    const prefix = findUniquePrefixLocale(value);
    if (prefix) return prefix;
  }

  return DEFAULT_LOCALE;
}

function getDisplayNames(locale: EffectiveLanguage): DisplayNames | null {
  const DisplayNamesClass = (
    Intl as typeof Intl & { DisplayNames?: DisplayNamesConstructor }
  ).DisplayNames;
  if (typeof DisplayNamesClass !== "function") return null;

  try {
    return new DisplayNamesClass([locale], {
      type: "language",
      fallback: "code",
    });
  } catch {
    return null;
  }
}

function fallbackLanguageName(locale: LocaleCode): string {
  return LANGUAGE_NAME_FALLBACKS[primarySubtag(locale)] ?? locale;
}

/** Human-readable language name, localised to the current widget language. */
export function getLanguageName(
  locale: LocaleCode,
  displayLocale: EffectiveLanguage,
): string {
  const fallback = fallbackLanguageName(locale);
  const displayNames = getDisplayNames(displayLocale);
  if (!displayNames) return fallback;

  try {
    const name = displayNames.of(locale);
    return name && name !== locale ? name : fallback;
  } catch {
    return fallback;
  }
}

/** All registered locales with display names, sorted for the language picker. */
export function getLanguageOptions(
  displayLocale: EffectiveLanguage,
): LanguageOption[] {
  return AVAILABLE_LOCALES.map((value) => ({
    value,
    label: getLanguageName(value, displayLocale),
  })).sort((a, b) => a.label.localeCompare(b.label, displayLocale));
}

export function setDocumentLanguage(language: EffectiveLanguage): void {
  document.documentElement.lang = language;
}
