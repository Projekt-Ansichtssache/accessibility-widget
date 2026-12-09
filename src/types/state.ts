import type { LocaleCode } from "../i18n/locales";

/** Manual language selection (`auto`) or any locale registered in `src/i18n`. */
export type Language = "auto" | LocaleCode;
/** A concrete locale that can be used for translations and speech synthesis. */
export type EffectiveLanguage = LocaleCode;
export type WidgetTheme = "system" | "light" | "dark";
export type ProfileId =
  "vision" | "dyslexie" | "adhs" | "motor" | "kognitiv" | "epilepsie";
export type ContrastMode = "normal" | "dark" | "light" | "high";
export type TextAlignment = "standard" | "left" | "center";
export type ReadingFont = "system" | "atkinson" | "lexend" | "opendyslexic";
export type ColorTheme =
  "normal" | "soft" | "sepia" | "dark" | "cream" | "lightblue";
export type RulerMovement = "snap" | "pointer";
export type WidgetPosition =
  "bottom-left" | "bottom-right" | "top-left" | "top-right";

/** Persisted widget preferences. Keys intentionally match the legacy storage format. */
export interface WidgetState {
  language: Language;
  widgetTheme: WidgetTheme;
  simpleView: boolean;
  largeTargets: boolean;
  keyboardNavigation: boolean;
  profile: ProfileId | null;
  contrast: ContrastMode;
  textSize: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: TextAlignment;
  linkHighlight: boolean;
  headingHighlight: boolean;
  focusMode: boolean;
  reduceDistractions: boolean;
  hideDistractions: boolean;
  bionicReading: boolean;
  wordSpacing: number;
  readingFont: ReadingFont;
  constrainLineWidth: boolean;
  highlightParagraph: boolean;
  highlightSentence: boolean;
  grayscale: boolean;
  readingRuler: boolean;
  rulerMovement: RulerMovement;
  readingProgress: boolean;
  readingMagnifier: boolean;
  speechRate: number;
  speechVoice: string;
  readingTime: boolean;
  pomodoroEnabled: boolean;
  pomodoroMinutes: number;
  pomodoroSeconds: number;
  breakMinutes: number;
  breakSeconds: number;
  timerSound: boolean;
  summaryMode: boolean;
  collapseLongParagraphs: boolean;
  colorTheme: ColorTheme;
  reducedSaturation: boolean;
  calmNotifications: boolean;
  rulerHeight: number;
  // Motor accessibility additions
  widgetPosition: WidgetPosition;
  widgetPositionX: number | null;
  widgetPositionY: number | null;
  closeOnOutsideClick: boolean;
  largeCursor: boolean;
  strongFocusRing: boolean;
  targetSpacing: boolean;
  doubleClickProtection: boolean;
  dwellClick: boolean;
  dwellTime: number;
}

export type NumericStateKey = {
  [K in keyof WidgetState]: WidgetState[K] extends number ? K : never;
}[keyof WidgetState];

export type ProfileSettings = Partial<WidgetState>;
