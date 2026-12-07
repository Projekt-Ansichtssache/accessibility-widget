import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "ui", "controls.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { setupControls } = await import(moduleUrl);

test("profile changes report the localized name and resulting active state", () => {
  const listeners = new Map();
  const profileButton = {
    dataset: { profile: "motor" },
    querySelector: (selector) =>
      selector === ".profile-name" ? { textContent: "Motor skills" } : null,
    addEventListener: (type, listener) => listeners.set(type, listener),
  };
  const shadow = {
    querySelector: () => null,
    querySelectorAll: (selector) =>
      selector === ".profile-btn" ? [profileButton] : [],
  };
  const changes = [];

  setupControls(
    { shadow },
    {
      applyChange: () => changes.push("apply"),
      onLanguageChange() {},
      onReset() {},
      onProfileChange: (profileName, enabled) =>
        changes.push({ profileName, enabled }),
      onPresetApplied() {},
      onSpeech() {},
      onTimer() {},
      onTimerSettingChange() {},
      onTimerSoundChange() {},
      onDismissNotice() {},
    },
  );

  listeners.get("click")();
  listeners.get("click")();

  assert.deepEqual(changes, [
    "apply",
    { profileName: "Motor skills", enabled: true },
    "apply",
    { profileName: "Motor skills", enabled: false },
  ]);
});

test("clicking the active preset profile turns it off", () => {
  const listeners = new Map();
  const profileButton = {
    dataset: { profile: "kognitiv" },
    querySelector: (selector) =>
      selector === ".profile-name" ? { textContent: "Cognitive" } : null,
    addEventListener: (type, listener) => listeners.set(type, listener),
  };
  const changes = [];
  const shadow = {
    querySelector: () => null,
    querySelectorAll: (selector) =>
      selector === ".profile-btn" ? [profileButton] : [],
  };

  setupControls(
    { shadow },
    {
      applyChange() {},
      onLanguageChange() {},
      onReset() {},
      onProfileChange: (_profileName, enabled) => changes.push(enabled),
      onPresetApplied: () => changes.push("preset applied"),
      onSpeech() {},
      onTimer() {},
      onTimerSettingChange() {},
      onTimerSoundChange() {},
      onDismissNotice() {},
    },
  );

  listeners.get("click")();
  listeners.get("click")();

  assert.deepEqual(changes, [true, "preset applied", false]);
});

test("search announces no matches when the empty status becomes visible", () => {
  let inputListener;
  const panelClasses = new Set();
  const panel = {
    classList: {
      toggle(name, enabled) {
        if (enabled) panelClasses.add(name);
        else panelClasses.delete(name);
      },
    },
  };
  const search = {
    value: "not found",
    addEventListener: (_type, listener) => {
      inputListener = listener;
    },
  };
  const emptyStatus = {
    hidden: true,
    textContent: "No matching settings found",
  };
  const shadow = {
    querySelector: (selector) => {
      if (selector === "#settings-search") return search;
      if (selector === "#settings-search-empty") return emptyStatus;
      if (selector === "#a11y-panel") return panel;
      return null;
    },
    querySelectorAll: () => [],
  };

  setupControls(
    {
      shadow,
      t: (key) =>
        key === "noSettingsFound" ? "No matching settings found" : key,
    },
    {
      applyChange() {},
      onLanguageChange() {},
      onReset() {},
      onProfileChange() {},
      onPresetApplied() {},
      onSpeech() {},
      onTimer() {},
      onTimerSettingChange() {},
      onTimerSoundChange() {},
      onDismissNotice() {},
    },
  );

  inputListener();

  assert.equal(emptyStatus.hidden, false);
  assert.equal(emptyStatus.textContent, "No matching settings found");
  assert.equal(panelClasses.has("searching"), true);

  search.value = "";
  inputListener();
  assert.equal(panelClasses.has("searching"), false);
});

test("view mode buttons apply the selected simple view state", () => {
  const listeners = new Map();
  const buttons = ["simple", "all"].map((viewMode) => ({
    dataset: { viewMode },
    addEventListener: (type, listener) => listeners.set(viewMode, listener),
  }));
  const changes = [];

  setupControls(
    {
      shadow: {
        querySelector: () => null,
        querySelectorAll: (selector) =>
          selector === "[data-view-mode]" ? buttons : [],
      },
    },
    {
      applyChange: () => changes.push("apply"),
      onLanguageChange() {},
      onReset() {},
      onProfileChange() {},
      onPresetApplied() {},
      onSpeech() {},
      onTimer() {},
      onTimerSettingChange() {},
      onTimerSoundChange() {},
      onDismissNotice() {},
    },
  );

  listeners.get("simple")();
  listeners.get("all")();

  assert.deepEqual(changes, ["apply", "apply"]);
});
