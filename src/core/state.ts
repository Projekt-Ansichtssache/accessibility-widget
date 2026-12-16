import { DEFAULTS, PROFILE_IDS } from "./config";
import { normalizeLanguage } from "./language";
import { readStoredState, writeStoredState } from "./storage";
import {
  PREVIOUS_DYSLEXIA_PRESETS,
  PROFILE_PRESETS,
} from "../presets/accessibility";
import type { WidgetState } from "../types";

let state: WidgetState = { ...DEFAULTS };
let saveStatusHandler: ((success: boolean) => void) | null = null;

function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

function nullableOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | null {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : null;
}

function numberValue(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  // Older releases occasionally persisted numeric values as strings.
  if (
    typeof value === "string" &&
    value.trim() !== "" &&
    Number.isFinite(Number(value))
  ) {
    return Number(value);
  }
  return fallback;
}

function secondsValue(value: unknown, fallback: number): number {
  return Math.min(59, Math.max(0, Math.trunc(numberValue(value, fallback))));
}

function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function nullablePosition(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value))
    : null;
}

/** Convert untrusted stored JSON into a fully typed state without blind assertions. */
export function normalizeState(raw: unknown): WidgetState {
  const source: Record<string, unknown> =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  return {
    language:
      source.language === undefined
        ? DEFAULTS.language
        : normalizeLanguage(source.language),
    widgetTheme: oneOf(
      source.widgetTheme,
      ["system", "light", "dark"],
      DEFAULTS.widgetTheme,
    ),
    simpleView: booleanValue(source.simpleView, DEFAULTS.simpleView),
    largeTargets: booleanValue(source.largeTargets, DEFAULTS.largeTargets),
    keyboardNavigation: booleanValue(
      source.keyboardNavigation,
      DEFAULTS.keyboardNavigation,
    ),
    profile: nullableOneOf(source.profile, PROFILE_IDS),
    contrast: oneOf(
      source.contrast,
      ["normal", "dark", "light", "high"],
      DEFAULTS.contrast,
    ),
    textSize: numberValue(source.textSize, DEFAULTS.textSize),
    lineHeight: numberValue(source.lineHeight, DEFAULTS.lineHeight),
    letterSpacing: numberValue(source.letterSpacing, DEFAULTS.letterSpacing),
    textAlign: oneOf(
      source.textAlign,
      ["standard", "left", "center"],
      DEFAULTS.textAlign,
    ),
    linkHighlight: booleanValue(source.linkHighlight, DEFAULTS.linkHighlight),
    headingHighlight: booleanValue(
      source.headingHighlight,
      DEFAULTS.headingHighlight,
    ),
    focusMode: booleanValue(source.focusMode, DEFAULTS.focusMode),
    reduceDistractions: booleanValue(
      source.reduceDistractions,
      DEFAULTS.reduceDistractions,
    ),
    hideDistractions: booleanValue(
      source.hideDistractions,
      DEFAULTS.hideDistractions,
    ),
    bionicReading: booleanValue(source.bionicReading, DEFAULTS.bionicReading),
    wordSpacing: numberValue(source.wordSpacing, DEFAULTS.wordSpacing),
    readingFont: oneOf(
      source.readingFont,
      ["system", "atkinson", "lexend", "opendyslexic"],
      DEFAULTS.readingFont,
    ),
    constrainLineWidth: booleanValue(
      source.constrainLineWidth,
      DEFAULTS.constrainLineWidth,
    ),
    highlightParagraph: booleanValue(
      source.highlightParagraph,
      DEFAULTS.highlightParagraph,
    ),
    highlightSentence: booleanValue(
      source.highlightSentence,
      DEFAULTS.highlightSentence,
    ),
    grayscale: booleanValue(source.grayscale, DEFAULTS.grayscale),
    readingRuler: booleanValue(source.readingRuler, DEFAULTS.readingRuler),
    rulerMovement: oneOf(
      source.rulerMovement,
      ["snap", "pointer"],
      DEFAULTS.rulerMovement,
    ),
    readingProgress: booleanValue(
      source.readingProgress,
      DEFAULTS.readingProgress,
    ),
    readingMagnifier: booleanValue(
      source.readingMagnifier,
      DEFAULTS.readingMagnifier,
    ),
    speechRate: numberValue(source.speechRate, DEFAULTS.speechRate),
    speechVoice:
      typeof source.speechVoice === "string" && source.speechVoice.length <= 512
        ? source.speechVoice
        : DEFAULTS.speechVoice,
    readingTime: booleanValue(source.readingTime, DEFAULTS.readingTime),
    pomodoroEnabled: booleanValue(
      source.pomodoroEnabled,
      DEFAULTS.pomodoroEnabled,
    ),
    pomodoroMinutes: numberValue(
      source.pomodoroMinutes,
      DEFAULTS.pomodoroMinutes,
    ),
    pomodoroSeconds: secondsValue(
      source.pomodoroSeconds,
      DEFAULTS.pomodoroSeconds,
    ),
    breakMinutes: numberValue(source.breakMinutes, DEFAULTS.breakMinutes),
    breakSeconds: secondsValue(source.breakSeconds, DEFAULTS.breakSeconds),
    timerSound: booleanValue(source.timerSound, DEFAULTS.timerSound),
    summaryMode: booleanValue(source.summaryMode, DEFAULTS.summaryMode),
    collapseLongParagraphs: booleanValue(
      source.collapseLongParagraphs,
      DEFAULTS.collapseLongParagraphs,
    ),
    colorTheme: oneOf(
      source.colorTheme,
      ["normal", "soft", "sepia", "dark", "cream", "lightblue"],
      DEFAULTS.colorTheme,
    ),
    reducedSaturation: booleanValue(
      source.reducedSaturation,
      DEFAULTS.reducedSaturation,
    ),
    calmNotifications: booleanValue(
      source.calmNotifications,
      DEFAULTS.calmNotifications,
    ),
    rulerHeight: numberValue(source.rulerHeight, DEFAULTS.rulerHeight),
    // Motor accessibility additions
    widgetPosition: oneOf(
      source.widgetPosition,
      ["bottom-left", "bottom-right", "top-left", "top-right"],
      DEFAULTS.widgetPosition,
    ),
    widgetPositionX: nullablePosition(source.widgetPositionX),
    widgetPositionY: nullablePosition(source.widgetPositionY),
    closeOnOutsideClick: booleanValue(
      source.closeOnOutsideClick,
      DEFAULTS.closeOnOutsideClick,
    ),
    largeCursor: booleanValue(source.largeCursor, DEFAULTS.largeCursor),
    strongFocusRing: booleanValue(
      source.strongFocusRing,
      DEFAULTS.strongFocusRing,
    ),
    targetSpacing: booleanValue(source.targetSpacing, DEFAULTS.targetSpacing),
    doubleClickProtection: booleanValue(
      source.doubleClickProtection,
      DEFAULTS.doubleClickProtection,
    ),
    dwellClick: booleanValue(source.dwellClick, DEFAULTS.dwellClick),
    dwellTime: Math.min(
      3000,
      Math.max(500, numberValue(source.dwellTime, DEFAULTS.dwellTime)),
    ),
  };
}

/** Apply the same compatibility repairs the legacy widget applied after loading state. */
export function migrateState(current: WidgetState): boolean {
  let migrated = false;

  if (current.rulerHeight < 60 || current.rulerHeight > 240) {
    // Very thin bands made the focus mask look like a blank page in older versions.
    current.rulerHeight = Math.min(240, Math.max(60, current.rulerHeight));
    migrated = true;
  }
  if (current.profile === "adhs" && current.colorTheme === "soft") {
    current.colorTheme = DEFAULTS.colorTheme;
    migrated = true;
  }
  if (current.profile === "dyslexie") {
    const usesDefaultTypography =
      current.readingFont === DEFAULTS.readingFont &&
      current.textSize === DEFAULTS.textSize &&
      current.lineHeight === DEFAULTS.lineHeight &&
      current.letterSpacing === DEFAULTS.letterSpacing &&
      current.wordSpacing === DEFAULTS.wordSpacing;
    const usesPreviousPreset = PREVIOUS_DYSLEXIA_PRESETS.some((preset) =>
      Object.entries(preset).every(
        ([key, value]) => current[key as keyof WidgetState] === value,
      ),
    );

    if (usesDefaultTypography || usesPreviousPreset) {
      Object.assign(current, PROFILE_PRESETS.dyslexie);
      migrated = true;
    }
  }
  if (current.profile === "epilepsie") {
    const epilepsyPreset = PROFILE_PRESETS.epilepsie;
    const presetKeys = Object.keys(epilepsyPreset ?? {});
    const allDefaults = presetKeys.every(
      (key) =>
        current[key as keyof WidgetState] ===
        DEFAULTS[key as keyof typeof DEFAULTS],
    );
    if (allDefaults) {
      Object.assign(current, epilepsyPreset);
      migrated = true;
    }
  }

  return migrated;
}

export function getState(): WidgetState {
  return state;
}

export function setSetting<K extends keyof WidgetState>(
  key: K,
  value: WidgetState[K],
): void {
  state[key] = value;
}

/** Applies a value coming from a typed-in form control without trusting its key. */
export function setValidatedSetting(key: string, value: string | number): void {
  if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return;
  const field = key as keyof WidgetState;
  const current = state[field];

  if (
    typeof current === "number" &&
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    Object.assign(state, { [field]: value });
  } else if (typeof current === "string" && typeof value === "string") {
    Object.assign(state, { [field]: value });
  }
}

/** Flips a boolean setting identified by a data attribute. */
export function toggleBooleanSetting(key: string): void {
  if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return;
  const field = key as keyof WidgetState;
  if (typeof state[field] !== "boolean") return;
  Object.assign(state, { [field]: !state[field] });
}

export function loadState(): void {
  const stored = readStoredState();
  if (stored === null) return;

  state = normalizeState(stored);
  const resetWidgetPosition =
    state.widgetPosition !== DEFAULTS.widgetPosition ||
    state.widgetPositionX !== null ||
    state.widgetPositionY !== null;
  state.widgetPosition = DEFAULTS.widgetPosition;
  state.widgetPositionX = null;
  state.widgetPositionY = null;

  if (migrateState(state) || resetWidgetPosition) writeStoredState(state);
}

export function setSaveStatusHandler(
  handler: (success: boolean) => void,
): void {
  saveStatusHandler = handler;
}

export function saveState(): void {
  const success = writeStoredState(state);
  saveStatusHandler?.(success);
}

export function resetState(): void {
  state = {
    ...DEFAULTS,
    language: state.language,
    simpleView: state.simpleView,
  };
}
