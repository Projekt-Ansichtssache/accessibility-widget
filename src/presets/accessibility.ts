import type { PresetCollection } from "../types";

/** Profile defaults, kept identical to the legacy widget presets. */
export const PROFILE_PRESETS: PresetCollection["presets"] = {
  vision: {
    textSize: 150,
    lineHeight: 130,
    letterSpacing: 105,
    contrast: "high",
    linkHighlight: true,
    headingHighlight: true,
    readingFont: "atkinson",
    constrainLineWidth: true,
  },
  adhs: {
    focusMode: true,
    readingRuler: false,
    reduceDistractions: true,
    hideDistractions: false,
    bionicReading: false,
    lineHeight: 130,
    letterSpacing: 100,
    wordSpacing: 100,
    textAlign: "left",
    highlightParagraph: false,
    highlightSentence: false,
    readingProgress: true,
    readingTime: false,
    summaryMode: false,
    collapseLongParagraphs: false,
    constrainLineWidth: false,
    readingFont: "system",
    pomodoroEnabled: false,
    rulerHeight: 100,
    colorTheme: "normal",
    reducedSaturation: false,
    grayscale: false,
    calmNotifications: true,
  },
  dyslexie: {
    readingFont: "opendyslexic",
    textSize: 110,
    lineHeight: 120,
    letterSpacing: 110,
    wordSpacing: 105,
    textAlign: "left",
    readingRuler: true,
    focusMode: false,
    constrainLineWidth: false,
    colorTheme: "cream",
  },
  kognitiv: {
    readingFont: "atkinson",
    textSize: 110,
    lineHeight: 130,
    letterSpacing: 105,
    wordSpacing: 105,
    textAlign: "left",
    constrainLineWidth: true,
    reduceDistractions: true,
    calmNotifications: true,
  },
  motor: {
    strongFocusRing: true,
    targetSpacing: true,
    reduceDistractions: true,
    closeOnOutsideClick: false,
    lineHeight: 130,
  },
};

/** Superseded dyslexia values still recognized when restoring older saved settings. */
export const PREVIOUS_DYSLEXIA_PRESETS: PresetCollection["previousDyslexiaPresets"] =
  [
    {
      textSize: 120,
      lineHeight: 170,
      letterSpacing: 160,
      wordSpacing: 150,
      constrainLineWidth: false,
    },
    {
      textSize: 115,
      lineHeight: 150,
      letterSpacing: 115,
      wordSpacing: 110,
      constrainLineWidth: true,
    },
  ];
