// AUTO-GENERATED FILE - DO NOT EDIT MANUALLY.
// Add or remove JSON files in src/i18n and run `npm run i18n:generate`
// (also runs automatically before builds and type checks).

import locale0 from "./de-DE.json";
import locale1 from "./en-US.json";
import locale2 from "./es-ES.json";
import locale3 from "./fr-FR.json";
import locale4 from "./nl-NL.json";

export const DEFAULT_LOCALE = "en-US" as const;

export const dictionaries = {
  "de-DE": locale0,
  "en-US": locale1,
  "es-ES": locale2,
  "fr-FR": locale3,
  "nl-NL": locale4,
} as const;

export type LocaleCode = keyof typeof dictionaries;

export const AVAILABLE_LOCALES: readonly LocaleCode[] = Object.keys(
  dictionaries,
).sort() as LocaleCode[];

export function isLocaleCode(value: unknown): value is LocaleCode {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(dictionaries, value);
}
