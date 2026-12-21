import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
};
const bundled = await build({
  entryPoints: [path.join(root, "src", "core", "state.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const presetsBundle = await build({
  entryPoints: [path.join(root, "src", "presets", "accessibility.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const defaultsBundle = await build({
  entryPoints: [path.join(root, "src", "core", "config.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = (output) =>
  `data:text/javascript;base64,${Buffer.from(output.contents).toString("base64")}`;
const {
  normalizeState,
  migrateState,
  loadState,
  saveState,
  setSetting,
  setSaveStatusHandler,
  resetState,
  getState,
} = await import(moduleUrl(bundled.outputFiles[0]));
const { PROFILE_PRESETS } = await import(
  moduleUrl(presetsBundle.outputFiles[0])
);
const { DEFAULTS } = await import(moduleUrl(defaultsBundle.outputFiles[0]));

test("stored values are normalised with legacy defaults", () => {
  const state = normalizeState({
    bogus: true,
    profile: "unknown",
    widgetTheme: "neon",
    rulerHeight: "abc",
  });
  assert.equal(state.profile, null);
  assert.equal(state.widgetTheme, "system");
  assert.equal(state.rulerHeight, 100);
  assert.equal(state.textSize, 100);
  assert.equal(state.pomodoroSeconds, 0);
  assert.equal(state.breakSeconds, 0);
  assert.equal(
    normalizeState({ pomodoroSeconds: 73, breakSeconds: -5 }).pomodoroSeconds,
    59,
  );
  assert.equal(
    normalizeState({ pomodoroSeconds: 73, breakSeconds: -5 }).breakSeconds,
    0,
  );
  assert.equal(normalizeState({ pomodoroSeconds: "12" }).pomodoroSeconds, 12);
  assert.equal(state.calmNotifications, true);
  assert.equal(normalizeState(null).language, "auto");
  assert.equal(normalizeState({}).language, "auto");
  assert.equal(normalizeState({ language: "auto" }).language, "auto");
  assert.equal(normalizeState({ textSize: "150" }).textSize, 150);
  assert.equal(normalizeState({ language: "de" }).language, "de-DE");
  assert.equal(normalizeState({ language: "en" }).language, "en-US");
  assert.equal(normalizeState({ language: "xx-XX" }).language, "auto");
});

test("legacy dyslexia settings are migrated to the current preset", () => {
  const migrated = normalizeState({ profile: "dyslexie" });
  assert.equal(migrateState(migrated), true);
  assert.equal(migrated.readingFont, "opendyslexic");
  assert.equal(migrated.colorTheme, "cream");
  assert.equal(migrated.textSize, 110);

  const previous = normalizeState({
    profile: "dyslexie",
    textSize: 120,
    lineHeight: 170,
    letterSpacing: 160,
    wordSpacing: 150,
    constrainLineWidth: false,
  });
  assert.equal(migrateState(previous), true);
  assert.equal(previous.readingFont, "opendyslexic");
});

test("visual comfort profile combines readable typography with motor targets", () => {
  assert.equal(PROFILE_PRESETS.vision.textSize, 150);
  assert.equal(PROFILE_PRESETS.vision.lineHeight, 130);
  assert.equal(PROFILE_PRESETS.vision.strongFocusRing, true);
  assert.equal(PROFILE_PRESETS.vision.targetSpacing, true);
  assert.equal(PROFILE_PRESETS.vision.largeTargets, true);
});

test("dyslexia preset leaves the reading ruler optional", () => {
  assert.equal(Object.hasOwn(PROFILE_PRESETS.dyslexie, "readingRuler"), false);
  assert.equal(PROFILE_PRESETS.dyslexie.readingFont, "opendyslexic");
  assert.equal(PROFILE_PRESETS.dyslexie.letterSpacing, 110);
  assert.equal(PROFILE_PRESETS.dyslexie.wordSpacing, 105);
});

test("ADHS profile enables focus mode but not the reading ruler automatically", () => {
  assert.equal(PROFILE_PRESETS.adhs.focusMode, true);
  assert.equal(PROFILE_PRESETS.adhs.readingRuler, false);

  const adhs = normalizeState({
    profile: "adhs",
    colorTheme: "soft",
    focusMode: true,
    readingRuler: false,
  });
  assert.equal(migrateState(adhs), true);
  assert.equal(adhs.colorTheme, "normal");
  assert.equal(adhs.readingRuler, false);

  const thin = normalizeState({ rulerHeight: 20 });
  assert.equal(migrateState(thin), true);
  assert.equal(thin.rulerHeight, 60);

  const tall = normalizeState({ rulerHeight: 999 });
  assert.equal(migrateState(tall), true);
  assert.equal(tall.rulerHeight, 240);
});

test("already-valid states are left untouched", () => {
  const state = normalizeState({
    textSize: 130,
    profile: "vision",
    rulerHeight: 120,
  });
  assert.equal(migrateState(state), false);
  assert.equal(state.textSize, 130);
  assert.equal(state.rulerHeight, 120);
});

test("settings survive a save and reload cycle", () => {
  setSetting("textSize", 145);
  setSetting("language", "en-US");
  saveState();

  const persisted = JSON.parse(storage.get("a11y-widget-state"));
  assert.equal(persisted.textSize, 145);
  assert.equal(persisted.language, "en-US");

  resetState();
  assert.equal(getState().textSize, 100);
  loadState();
  assert.equal(getState().textSize, 145);
  assert.equal(getState().language, "en-US");
});

test("reset preserves language and simple-view preference", () => {
  resetState();
  setSetting("language", "de-DE");
  setSetting("simpleView", true);
  setSetting("profile", "vision");

  resetState();

  assert.equal(getState().language, "de-DE");
  assert.equal(getState().simpleView, true);
  assert.equal(getState().profile, null);
  assert.equal(getState().textSize, 100);
  assert.equal(getState().contrast, "normal");
});

test("simpleView defaults for legacy data and persists explicit values", () => {
  storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
  resetState();
  loadState();
  assert.equal(getState().textSize, 125);
  assert.equal(getState().simpleView, false);

  assert.equal(normalizeState({ simpleView: true }).simpleView, true);
  assert.equal(normalizeState({ simpleView: false }).simpleView, false);

  setSetting("simpleView", true);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().simpleView, true);

  setSetting("simpleView", false);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().simpleView, false);
});

test("largeTargets defaults for legacy data and persists explicit values", () => {
  storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
  resetState();
  loadState();
  assert.equal(getState().largeTargets, false);

  assert.equal(normalizeState({ largeTargets: true }).largeTargets, true);
  assert.equal(normalizeState({ largeTargets: false }).largeTargets, false);

  setSetting("largeTargets", true);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().largeTargets, true);

  setSetting("largeTargets", false);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().largeTargets, false);
});

test("speech voice defaults to automatic and persists a selected local voice", () => {
  assert.equal(normalizeState({}).speechVoice, "auto");
  assert.equal(normalizeState({ speechVoice: 12 }).speechVoice, "auto");
  assert.equal(
    normalizeState({ speechVoice: "system-voice-uri" }).speechVoice,
    "system-voice-uri",
  );

  setSetting("speechVoice", "system-voice-uri");
  saveState();
  resetState();
  loadState();
  assert.equal(getState().speechVoice, "system-voice-uri");
  resetState();
});

test("keyboardNavigation defaults for legacy data and persists explicit values", () => {
  storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
  resetState();
  loadState();
  assert.equal(getState().keyboardNavigation, false);

  assert.equal(
    normalizeState({ keyboardNavigation: true }).keyboardNavigation,
    true,
  );
  assert.equal(
    normalizeState({ keyboardNavigation: false }).keyboardNavigation,
    false,
  );

  setSetting("keyboardNavigation", true);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().keyboardNavigation, true);

  setSetting("keyboardNavigation", false);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().keyboardNavigation, false);
});

test("widget position always resets to bottom-left when state loads", () => {
  storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
  resetState();
  loadState();
  assert.equal(getState().widgetPosition, "bottom-left");

  assert.equal(
    normalizeState({ widgetPosition: "top-right" }).widgetPosition,
    "top-right",
  );
  assert.equal(
    normalizeState({ widgetPosition: "invalid" }).widgetPosition,
    "bottom-left",
  );

  setSetting("widgetPosition", "top-right");
  setSetting("widgetPositionX", 0.8);
  setSetting("widgetPositionY", 0.8);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().widgetPosition, "bottom-left");
  assert.equal(getState().widgetPositionX, null);
  assert.equal(getState().widgetPositionY, null);
});

test("dragged widget coordinates are clamped and default to automatic placement", () => {
  assert.equal(normalizeState({}).widgetPositionX, null);
  assert.equal(normalizeState({}).widgetPositionY, null);
  assert.equal(
    normalizeState({ widgetPositionX: -0.5, widgetPositionY: 1.5 })
      .widgetPositionX,
    0,
  );
  assert.equal(
    normalizeState({ widgetPositionX: -0.5, widgetPositionY: 1.5 })
      .widgetPositionY,
    1,
  );
});

test("motor boolean fields default false and persist explicit values", () => {
  for (const key of [
    "largeCursor",
    "strongFocusRing",
    "targetSpacing",
    "doubleClickProtection",
    "dwellClick",
    "closeOnOutsideClick",
  ]) {
    storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
    resetState();
    loadState();
    assert.equal(getState()[key], key === "closeOnOutsideClick");

    assert.equal(normalizeState({ [key]: true })[key], true);
    assert.equal(normalizeState({ [key]: false })[key], false);

    setSetting(key, true);
    saveState();
    resetState();
    loadState();
    assert.equal(getState()[key], true);

    setSetting(key, false);
    saveState();
    resetState();
    loadState();
    assert.equal(getState()[key], false);
  }
});

test("dwellTime defaults to 1200 and clamps to valid range", () => {
  storage.set("a11y-widget-state", JSON.stringify({ textSize: 125 }));
  resetState();
  loadState();
  assert.equal(getState().dwellTime, 1200);

  assert.equal(normalizeState({ dwellTime: 500 }).dwellTime, 500);
  assert.equal(normalizeState({ dwellTime: 3000 }).dwellTime, 3000);
  assert.equal(normalizeState({ dwellTime: 100 }).dwellTime, 500);
  assert.equal(normalizeState({ dwellTime: 9999 }).dwellTime, 3000);
  assert.equal(normalizeState({ dwellTime: "abc" }).dwellTime, 1200);

  setSetting("dwellTime", 2000);
  saveState();
  resetState();
  loadState();
  assert.equal(getState().dwellTime, 2000);
});

test("motor preset applies motor-specific values when assigned", () => {
  // Presets are applied by controls.ts via Object.assign(state, preset)
  // after resetting previous profile keys. Simulate that here.
  const state = { ...normalizeState({ profile: null }) };
  Object.assign(state, PROFILE_PRESETS.motor);
  assert.equal(state.strongFocusRing, true);
  assert.equal(state.targetSpacing, true);
  assert.equal(state.largeTargets, true);
  assert.equal(state.doubleClickProtection, true);
  assert.equal(state.reduceDistractions, false);
  assert.equal(state.closeOnOutsideClick, false);
  assert.equal(state.lineHeight, 130);
  assert.equal(state.profile, null); // preset does not set profile

  // Deactivating motor resets preset keys to defaults (same as controls.ts)
  const motorDefaults = {
    strongFocusRing: false,
    targetSpacing: false,
    largeTargets: false,
    doubleClickProtection: false,
    reduceDistractions: false,
    closeOnOutsideClick: true,
    lineHeight: 100,
  };
  const deactivated = { ...state };
  const keys = Object.keys(PROFILE_PRESETS.motor);
  keys.forEach((key) => {
    Object.assign(deactivated, { [key]: motorDefaults[key] });
  });
  assert.equal(deactivated.strongFocusRing, false);
  assert.equal(deactivated.targetSpacing, false);
  assert.equal(deactivated.largeTargets, false);
  assert.equal(deactivated.doubleClickProtection, false);
  assert.equal(deactivated.closeOnOutsideClick, true);
  assert.equal(deactivated.lineHeight, 100);
});

test("epilepsy preset contains expected values", () => {
  assert.equal(PROFILE_PRESETS.epilepsie.reduceDistractions, true);
  assert.equal(PROFILE_PRESETS.epilepsie.hideDistractions, true);
  assert.equal(PROFILE_PRESETS.epilepsie.reducedSaturation, true);
  assert.equal(PROFILE_PRESETS.epilepsie.calmNotifications, true);
});

test("epilepsy preset migration applies defaults for legacy state", () => {
  const state = normalizeState({
    profile: "epilepsie",
    reduceDistractions: false,
    hideDistractions: false,
    reducedSaturation: false,
    calmNotifications: true,
  });
  assert.equal(migrateState(state), true);
  assert.equal(state.reduceDistractions, true);
  assert.equal(state.hideDistractions, true);
  assert.equal(state.reducedSaturation, true);
  assert.equal(state.calmNotifications, true);
});

test("epilepsy preset migration does not override manual changes", () => {
  const state = normalizeState({
    profile: "epilepsie",
    reduceDistractions: true,
    hideDistractions: false,
    reducedSaturation: false,
    calmNotifications: true,
  });
  assert.equal(migrateState(state), false);
  assert.equal(state.reduceDistractions, true);
  assert.equal(state.hideDistractions, false);
  assert.equal(state.reducedSaturation, false);
});

test("epilepsy preset shares reduceDistractions with adhs on profile switch", () => {
  const state = { ...normalizeState({ profile: "adhs" }) };
  Object.assign(state, PROFILE_PRESETS.adhs);

  const previous = state.profile ? PROFILE_PRESETS[state.profile] : undefined;
  const preset = PROFILE_PRESETS.epilepsie;

  if (previous) {
    const newKeys = new Set(Object.keys(preset));
    Object.keys(previous).forEach((key) => {
      if (!newKeys.has(key)) {
        Object.assign(state, { [key]: DEFAULTS[key] });
      }
    });
  }
  state.profile = "epilepsie";
  Object.assign(state, preset);

  // reduceDistractions is shared by adhs and epilepsie, should remain true
  assert.equal(state.reduceDistractions, true);
  // hideDistractions is only in epilepsie preset, should become true
  assert.equal(state.hideDistractions, true);
  // reducedSaturation is only in epilepsie preset, should become true
  assert.equal(state.reducedSaturation, true);
  // calmNotifications is shared default true, should remain true
  assert.equal(state.calmNotifications, true);
  // focusMode is only in adhs preset, should reset to default false
  assert.equal(state.focusMode, false);
  // readingRuler is only in adhs preset, should reset to default false
  assert.equal(state.readingRuler, false);
});

test("loadState keeps defaults when localStorage read throws", () => {
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: () => {
      throw new Error("storage read blocked");
    },
    setItem: () => {},
  };

  try {
    resetState();
    loadState();
    assert.equal(getState().textSize, DEFAULTS.textSize);
  } finally {
    globalThis.localStorage = originalLocalStorage;
  }
});

test("saveState reports failure when localStorage write throws", () => {
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error("storage write blocked");
    },
  };

  const results = [];
  setSaveStatusHandler((success) => results.push(success));

  try {
    resetState();
    setSetting("textSize", 145);
    saveState();
    assert.equal(results.length, 1);
    assert.equal(results[0], false);
  } finally {
    globalThis.localStorage = originalLocalStorage;
    setSaveStatusHandler(() => {});
  }
});

test("saveState reports success when localStorage write succeeds", () => {
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {},
  };

  const results = [];
  setSaveStatusHandler((success) => results.push(success));

  try {
    resetState();
    setSetting("textSize", 145);
    saveState();
    assert.equal(results.length, 1);
    assert.equal(results[0], true);
  } finally {
    globalThis.localStorage = originalLocalStorage;
    setSaveStatusHandler(() => {});
  }
});
