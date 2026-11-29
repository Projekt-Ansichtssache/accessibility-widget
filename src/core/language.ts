import type { EffectiveLanguage, Language } from "../types";

export function detectLanguage(language: Language): EffectiveLanguage {
  if (language === "de" || language === "en") return language;

  const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const value of browserLanguages || []) {
    const current = String(value || "").toLowerCase();
    if (current.startsWith("de")) return "de";
    if (current.startsWith("en")) return "en";
  }

  return "de";
}

export function setDocumentLanguage(language: EffectiveLanguage): void {
  document.documentElement.lang = language;
}
