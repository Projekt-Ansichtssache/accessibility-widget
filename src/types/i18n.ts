import enUS from "../i18n/en-US.json";

/** The English source file defines the complete translation vocabulary. */
export type TranslationKey = keyof typeof enUS;
export type Translations = Record<TranslationKey, string>;
export type TranslationParams = Record<string, string | number>;
export type Translator = (
  key: TranslationKey,
  params?: TranslationParams,
) => string;
