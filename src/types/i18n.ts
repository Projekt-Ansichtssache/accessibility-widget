import de from "../i18n/de-DE.json";

export type TranslationKey = keyof typeof de;
export type Translations = Record<TranslationKey, string>;
export type TranslationParams = Record<string, string | number>;
export type Translator = (key: TranslationKey, params?: TranslationParams) => string;
