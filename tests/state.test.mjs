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
const moduleUrl = (output) =>
  `data:text/javascript;base64,${Buffer.from(output.contents).toString("base64")}`;
const {
  normalizeState,
  migrateState,
  loadState,
  saveState,
  setSetting,
  resetState,
  getState,
} = await import(moduleUrl(bundled.outputFiles[0]));
const { PROFILE_PRESETS } = await import(
  moduleUrl(presetsBundle.outputFiles[0])
);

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
