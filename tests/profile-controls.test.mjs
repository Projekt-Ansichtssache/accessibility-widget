import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  stdin: {
    contents:
      'export { setupControls } from "./src/ui/controls.ts"; export { setupProfileTooltips } from "./src/ui/panel.ts"; export { getState, resetState } from "./src/core/state.ts";',
    resolveDir: root,
    sourcefile: "profile-controls-test.ts",
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { setupControls, setupProfileTooltips, getState, resetState } =
  await import(moduleUrl);

test("profile tooltips persist across focus and pointer states, dismiss with Escape, and reopen", () => {
  const handlers = new Map();
  const tooltipHandlers = new Map();
  const tooltip = {
    addEventListener: (type, listener) => tooltipHandlers.set(type, listener),
    contains: (target) => target === tooltip,
  };
  const button = {
    dataset: { tooltipOpen: "false" },
    querySelector: (selector) =>
      selector === "[role='tooltip']" ? tooltip : null,
    addEventListener: (type, listener) => handlers.set(type, listener),
  };
  setupProfileTooltips({ querySelectorAll: () => [button] });
  const fire = (type, event = {}) =>
    handlers.get(type)({
      key: "",
      pointerType: "mouse",
      preventDefault() {},
      stopPropagation() {},
      ...event,
    });

  fire("pointerenter");
  assert.equal(button.dataset.tooltipOpen, "true");
  fire("pointerleave", { relatedTarget: tooltip });
  assert.equal(
    button.dataset.tooltipOpen,
    "true",
    "moving onto tooltip keeps it open",
  );
  tooltipHandlers.get("pointerenter")();
  assert.equal(button.dataset.tooltipOpen, "true");
  fire("pointerleave");
  assert.equal(button.dataset.tooltipOpen, "false");

  fire("focus");
  assert.equal(button.dataset.tooltipOpen, "true");
  let prevented = false;
  let stopped = false;
  fire("keydown", {
    key: "Escape",
    preventDefault() {
      prevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
  });
  assert.equal(button.dataset.tooltipOpen, "false");
  assert.equal(prevented, true);
  assert.equal(stopped, true, "Escape does not bubble to close the panel");
  assert.equal(
    button.dataset.tooltipOpen,
    "false",
    "focus remains but dismissal persists",
  );
  fire("blur");
  fire("focus");
  assert.equal(
    button.dataset.tooltipOpen,
    "true",
    "tooltip reopens after leaving and re-entering focus",
  );
  fire("blur");
  fire("pointerenter", { pointerType: "touch" });
  assert.equal(
    button.dataset.tooltipOpen,
    "false",
    "touch pointer does not trigger a tooltip",
  );
  fire("pointerenter");
  assert.equal(
    button.dataset.tooltipOpen,
    "true",
    "tooltip reopens on a new hover",
  );
});

test("profile changes report the localized name and resulting active state", () => {
  const listeners = new Map();
  const details = ["general", "motor"].map((profileSettings) => ({
    dataset: { profileSettings },
    open: false,
    toggleAttribute(name, enabled) {
      if (name === "open") this.open = enabled;
    },
  }));
  const profileButton = {
    dataset: { profile: "motor" },
    querySelector: (selector) =>
      selector === ".profile-name" ? { textContent: "Motor skills" } : null,
    addEventListener: (type, listener) => listeners.set(type, listener),
  };
  const shadow = {
    querySelector: () => null,
    querySelectorAll: (selector) =>
      selector === ".profile-btn"
        ? [profileButton]
        : selector === "[data-profile-settings]"
          ? details
          : [],
  };
  const changes = [];

  setupControls(
    { shadow },
    {
      applyChange: () => changes.push("apply"),
      onViewModeChange() {},
      onLanguageChange() {},
      onReset() {},
      onProfileChange: (profileName, enabled) =>
        changes.push({ profileName, enabled }),
      onPresetApplied: (target) => changes.push(["preset applied", target]),
      onSpeech() {},
      onTimer() {},
      onTimerSettingChange() {},
      onTimerSoundChange() {},
      onDismissNotice() {},
    },
  );

  listeners.get("click")();
  assert.deepEqual(
    details.map((item) => item.open),
    [false, false],
  );
  listeners.get("click")();
  assert.deepEqual(
    details.map((item) => item.open),
    [false, false],
  );

  assert.deepEqual(changes, [
    "apply",
    { profileName: "Motor skills", enabled: true },
    ["preset applied", null],
    "apply",
    { profileName: "Motor skills", enabled: false },
  ]);
});

test("clicking the active preset profile turns it off", () => {
  resetState();
  const listeners = new Map();
  const profileButton = {
    dataset: { profile: "dyslexie" },
    querySelector: (selector) =>
      selector === ".profile-name" ? { textContent: "Dyslexia" } : null,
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
      onViewModeChange() {},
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
  assert.equal(getState().profile, "dyslexie");
  assert.equal(getState().readingFont, "opendyslexic");
  listeners.get("click")();

  assert.deepEqual(changes, [true, "preset applied", false]);
  assert.equal(getState().profile, null);
  assert.equal(getState().readingFont, "system");
  assert.equal(getState().textSize, 100);
  assert.equal(getState().lineHeight, 100);
  assert.equal(getState().letterSpacing, 100);
  assert.equal(getState().wordSpacing, 100);
  assert.equal(getState().textAlign, "standard");
  assert.equal(getState().readingRuler, false);
  assert.equal(getState().colorTheme, "normal");
  resetState();
});

test("manual setting changes turn a selected profile into custom state and keep its values", () => {
  resetState();
  const listeners = new Map();
  const profileButton = {
    dataset: { profile: "adhs" },
    querySelector: () => ({ textContent: "ADHD mode" }),
    addEventListener: (type, listener) =>
      listeners.set(`profile-${type}`, listener),
  };
  const toggleButton = {
    dataset: { toggle: "largeTargets" },
    addEventListener: (type, listener) =>
      listeners.set(`toggle-${type}`, listener),
  };
  const shadow = {
    querySelector: () => null,
    querySelectorAll: (selector) => {
      if (selector === ".profile-btn") return [profileButton];
      if (selector === "button.toggle") return [toggleButton];
      return [];
    },
  };
  setupControls(
    { shadow, t: (key) => key },
    {
      applyChange() {},
      onViewModeChange() {},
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

  listeners.get("profile-click")();
  assert.equal(getState().profile, "adhs");
  assert.equal(getState().focusMode, true);

  listeners.get("toggle-click")();
  assert.equal(getState().profile, null);
  assert.equal(getState().focusMode, true);
  assert.equal(getState().largeTargets, true);
  resetState();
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
      onViewModeChange() {},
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

test("searching profile options keeps the real tab selection intact", () => {
  const classes = (initial = []) => {
    const values = new Set(initial);
    return {
      contains: (name) => values.has(name),
      toggle(name, enabled) {
        if (enabled) values.add(name);
        else values.delete(name);
      },
    };
  };
  let inputListener;
  const search = {
    value: "cognitive",
    addEventListener: (_type, listener) => {
      inputListener = listener;
    },
  };
  const emptyStatus = { hidden: true, textContent: "" };
  const panel = { classList: classes() };
  const profileButton = {
    textContent: "Cognitive",
    hidden: false,
    getAttribute: () => "Cognitive",
    addEventListener() {},
  };
  const profileOptions = {
    id: "simple-profile-options",
    hidden: true,
    classList: classes(["hidden"]),
    querySelectorAll: () => [profileButton],
  };
  const displayPanel = {
    id: "tab-display",
    hidden: true,
    classList: classes(["hidden"]),
    querySelectorAll: () => [],
  };
  const readingPanel = {
    id: "tab-reading",
    hidden: false,
    classList: classes(),
    querySelectorAll: () => [],
  };
  const tabButton = (id, controls, active) => ({
    id,
    hidden: false,
    textContent: id,
    classList: classes(active ? ["active"] : []),
    getAttribute: (name) =>
      name === "aria-controls"
        ? controls
        : name === "aria-selected"
          ? String(active)
          : null,
    setAttribute() {},
  });
  const tabs = [
    tabButton("btn-display", "tab-display", false),
    tabButton("btn-reading", "tab-reading", true),
  ];
  const panels = [profileOptions, displayPanel, readingPanel];
  const shadow = {
    querySelector: (selector) => {
      if (selector === "#settings-search") return search;
      if (selector === "#settings-search-empty") return emptyStatus;
      if (selector === "#a11y-panel") return panel;
      return null;
    },
    querySelectorAll: (selector) => {
      if (selector === "button.tab") return tabs;
      if (selector === ".tab-panel") return panels;
      if (selector === ".profile-btn" || selector.startsWith(".profile-btn,"))
        return [profileButton];
      return [];
    },
  };

  setupControls(
    { shadow, t: (key) => key },
    {
      applyChange() {},
      onViewModeChange() {},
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
  assert.equal(profileOptions.hidden, false);
  assert.equal(readingPanel.hidden, true);
  assert.equal(tabs[1].classList.contains("active"), true);

  search.value = "";
  inputListener();
  assert.equal(profileOptions.classList.contains("hidden"), true);
  assert.equal(readingPanel.classList.contains("hidden"), false);
  assert.equal(tabs[1].classList.contains("active"), true);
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
      onViewModeChange: (mode) => changes.push(mode),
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

  assert.deepEqual(changes, ["apply", "simple", "apply", "all"]);
});
