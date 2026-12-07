import type { Defaults, StepperSettings, WidgetConfig } from "../types";

export const CONFIG: WidgetConfig = {
  storageKey: "a11y-widget-state",
  widgetId: "a11y-widget-root",
  textSelectors: "p, li, blockquote, figcaption, td, th",
};

export const DEFAULTS: Defaults = {
  language: "auto",
  widgetTheme: "system",
  simpleView: false,
  largeTargets: false,
  keyboardNavigation: false,
  profile: null,
  contrast: "normal",
  textSize: 100,
  lineHeight: 100,
  letterSpacing: 100,
  textAlign: "standard",
  linkHighlight: false,
  headingHighlight: false,
  focusMode: false,
  reduceDistractions: false,
  hideDistractions: false,
  bionicReading: false,
  wordSpacing: 100,
  readingFont: "system",
  constrainLineWidth: false,
  highlightParagraph: false,
  highlightSentence: false,
  grayscale: false,
  readingRuler: false,
  rulerMovement: "snap",
  readingProgress: false,
  readingMagnifier: false,
  speechRate: 1,
  readingTime: false,
  pomodoroEnabled: false,
  pomodoroMinutes: 25,
  pomodoroSeconds: 0,
  breakMinutes: 5,
  breakSeconds: 0,
  timerSound: false,
  summaryMode: false,
  collapseLongParagraphs: false,
  colorTheme: "normal",
  reducedSaturation: false,
  calmNotifications: true,
  rulerHeight: 100,
};

export const STEPPERS: StepperSettings = {
  textSize: { step: 10, min: 60, max: 400 },
  lineHeight: { step: 10, min: 60, max: 200 },
  letterSpacing: { step: 5, min: 50, max: 200 },
};

export const PROFILE_IDS = [
  "vision",
  "dyslexie",
  "adhs",
  "motor",
  "kognitiv",
  "epilepsie",
] as const;
