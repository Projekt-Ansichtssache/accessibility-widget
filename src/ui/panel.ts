import { detectLanguage, getLanguageOptions } from "../core/language";
import type {
  EffectiveLanguage,
  TranslationKey,
  Translator,
  ProfileId,
  WidgetState,
} from "../types";

interface OptionDefinition {
  value: string;
  labelKey: TranslationKey;
}

interface SelectRowOptions {
  id: string;
  labelKey: TranslationKey;
  setting: keyof WidgetState;
  ariaKey: TranslationKey;
  options: OptionDefinition[];
  extraClass?: string;
}

interface RangeRowOptions {
  id: string;
  labelKey: TranslationKey;
  setting: keyof WidgetState;
  ariaKey: TranslationKey;
  min: number;
  max: number;
  step: number;
}

interface ToggleRowOptions {
  labelKey: TranslationKey;
  setting: keyof WidgetState;
  ariaKey: TranslationKey;
  extraClass?: string;
  descriptionKey?: TranslationKey;
}

interface StepperOptions {
  setting: "textSize" | "lineHeight" | "letterSpacing";
  labelKey: TranslationKey;
  downKey: TranslationKey;
  upKey: TranslationKey;
  resetKey: TranslationKey;
}

function text(key: TranslationKey, t: Translator): string {
  return `<span data-i18n="${key}">${t(key)}</span>`;
}

function selectedAttribute(
  state: WidgetState,
  setting: keyof WidgetState,
  value: string,
): string {
  return String(state[setting]) === value ? " selected" : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function languageOptions(
  state: WidgetState,
  t: Translator,
  displayLanguage: EffectiveLanguage,
): string {
  const automatic = `<option value="auto"${selectedAttribute(state, "language", "auto")} data-i18n="automatic">${t("automatic")}</option>`;
  const locales = getLanguageOptions(displayLanguage)
    .map(
      ({ value, label }) =>
        `<option value="${escapeHtml(value)}"${selectedAttribute(state, "language", value)}>${escapeHtml(label)}</option>`,
    )
    .join("");
  return `${automatic}${locales}`;
}

/** Rebuild the language picker when its labels or the active locale change. */
export function updateLanguageOptions(
  select: HTMLSelectElement,
  state: WidgetState,
  displayLanguage: EffectiveLanguage,
  t: Translator,
): void {
  select.innerHTML = languageOptions(state, t, displayLanguage);
  select.value = String(state.language);
}

export function syncProfileButtons(
  root: ParentNode,
  profile: ProfileId | null,
): void {
  root.querySelectorAll<HTMLButtonElement>(".profile-btn").forEach((button) => {
    const active = button.dataset.profile === profile;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

/** Connect profile help text to hover and keyboard focus. */
export function setupProfileTooltips(root: ParentNode): void {
  const description = root.querySelector<HTMLElement>("#profile-description");
  root.querySelectorAll<HTMLButtonElement>(".profile-btn").forEach((button) => {
    let hovered = false;
    let focused = false;
    let dismissed = false;
    const tooltip = button.querySelector<HTMLElement>("[role='tooltip']");
    if (!tooltip) return;
    const render = (): void => {
      const open = !dismissed && (hovered || focused);
      button.dataset.tooltipOpen = String(open);
      if (open && description) {
        description.textContent = tooltip.textContent?.trim() ?? "";
        description.dataset.visible = "true";
      }
      if (!hovered && !focused) dismissed = false;
    };
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      render();
    });
    button.addEventListener("pointerleave", () => {
      hovered = false;
      render();
    });
    button.addEventListener("focus", () => {
      focused = true;
      render();
    });
    button.addEventListener("blur", () => {
      focused = false;
      render();
    });
    button.addEventListener("click", () => {
      dismissed = true;
      button.dataset.tooltipOpen = "false";
    });
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || button.dataset.tooltipOpen !== "true")
        return;
      dismissed = true;
      button.dataset.tooltipOpen = "false";
      event.preventDefault();
      event.stopPropagation();
    });
  });
}

export function syncViewMode(root: ParentNode, simpleView: boolean): void {
  const panel = root.querySelector<HTMLElement>("#a11y-panel");
  if (panel) panel.dataset.simpleView = String(simpleView);
  root
    .querySelectorAll<HTMLButtonElement>("[data-view-mode]")
    .forEach((button) => {
      const active =
        button.dataset.viewMode === (simpleView ? "simple" : "all");
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
}

function selectRow(
  state: WidgetState,
  t: Translator,
  options: SelectRowOptions,
): string {
  const className = options.extraClass ? ` ${options.extraClass}` : "";
  const choices = options.options
    .map(
      (option) =>
        `<option value="${option.value}"${selectedAttribute(state, options.setting, option.value)} data-i18n="${option.labelKey}">${t(option.labelKey)}</option>`,
    )
    .join("");

  return `
    <label class="select-row${className}" for="${options.id}">
      ${text(options.labelKey, t)}
      <select id="${options.id}" data-setting="${options.setting}" data-i18n-label="${options.ariaKey}" aria-label="${t(options.ariaKey)}">
        ${choices}
      </select>
    </label>`;
}

function rangeRow(
  state: WidgetState,
  t: Translator,
  options: RangeRowOptions,
): string {
  const output =
    options.setting === "speechRate"
      ? `${Number(state[options.setting]).toFixed(1)}×`
      : options.setting === "dwellTime"
        ? `${String(state[options.setting])} ms`
        : `${String(state[options.setting])}%`;

  return `
    <div class="range-row">
      <span><label for="${options.id}">${text(options.labelKey, t)}</label> <output data-value-for="${options.setting}">${output}</output></span>
      <div class="range-controls">
        <input id="${options.id}" class="range-control" type="range" min="${options.min}" max="${options.max}" step="${options.step}" data-setting="${options.setting}" value="${String(state[options.setting])}" data-i18n-label="${options.ariaKey}" aria-label="${t(options.ariaKey)}">
        <button type="button" class="range-stepper-btn" data-action="${options.setting}-down" data-i18n-label="decreaseValue" aria-label="${t("decreaseValue")}">−</button>
        <button type="button" class="range-stepper-btn" data-action="${options.setting}-up" data-i18n-label="increaseValue" aria-label="${t("increaseValue")}">+</button>
      </div>
    </div>`;
}

function toggleRow(
  state: WidgetState,
  t: Translator,
  options: ToggleRowOptions,
): string {
  const className = options.extraClass ? ` ${options.extraClass}` : "";
  const description = options.descriptionKey
    ? `<span class="toggle-description" id="${options.setting}-description" data-i18n="${options.descriptionKey}">${t(options.descriptionKey)}</span>`
    : options.extraClass
      ? `<span class="link-highlight-description" id="link-highlight-description" data-i18n="highlightLinksDescription">${t("highlightLinksDescription")}</span>`
      : "";
  const describedBy = options.descriptionKey
    ? ` aria-describedby="${options.setting}-description"`
    : options.extraClass
      ? ' aria-describedby="link-highlight-description"'
      : "";

  return `
    <div class="toggle-row${className}">
      <span class="toggle-label">${text(options.labelKey, t)}${description}</span>
      <button class="toggle" role="switch" aria-checked="${state[options.setting]}" data-toggle="${options.setting}" data-i18n-label="${options.ariaKey}" aria-label="${t(options.ariaKey)}"${describedBy}>
        <span class="toggle-thumb"></span>
      </button>
    </div>`;
}

function stepper(
  state: WidgetState,
  t: Translator,
  options: StepperOptions,
): string {
  return `
    <div class="section-label" data-i18n="${options.labelKey}">${t(options.labelKey)}</div>
    <div class="stepper-row">
      <button class="stepper-btn" data-action="${options.setting}-down" data-i18n-label="${options.downKey}" aria-label="${t(options.downKey)}">−</button>
      <span class="stepper-value" id="${options.setting}-val">${String(state[options.setting])}%</span>
      <button class="stepper-btn" data-action="${options.setting}-up" data-i18n-label="${options.upKey}" aria-label="${t(options.upKey)}">+</button>
      <button class="stepper-btn reset" data-action="${options.setting}-reset" data-i18n-label="${options.resetKey}" aria-label="${t(options.resetKey)}" data-i18n-title="reset" title="${t("reset")}">↺</button>
    </div>`;
}

const SYSTEM_FONT: OptionDefinition = { value: "system", labelKey: "system" };
const ATKINSON_FONT: OptionDefinition = {
  value: "atkinson",
  labelKey: "fontAtkinson",
};
const LEXEND_FONT: OptionDefinition = {
  value: "lexend",
  labelKey: "fontLexend",
};
const OPEN_DYSLEXIC_FONT: OptionDefinition = {
  value: "opendyslexic",
  labelKey: "fontOpenDyslexic",
};

const FONT_OPTIONS: OptionDefinition[] = [
  SYSTEM_FONT,
  ATKINSON_FONT,
  LEXEND_FONT,
  OPEN_DYSLEXIC_FONT,
];
const DYSLEXIA_FONT_OPTIONS: OptionDefinition[] = [
  SYSTEM_FONT,
  OPEN_DYSLEXIC_FONT,
  LEXEND_FONT,
  ATKINSON_FONT,
];
const ADHD_FONT_OPTIONS: OptionDefinition[] = [
  SYSTEM_FONT,
  OPEN_DYSLEXIC_FONT,
  ATKINSON_FONT,
  LEXEND_FONT,
];

const ALIGN_OPTIONS: OptionDefinition[] = [
  { value: "standard", labelKey: "default" },
  { value: "left", labelKey: "left" },
  { value: "center", labelKey: "centered" },
];

/** Complete shadow DOM markup, with translation keys bound for language switching. */
export function buildPanelMarkup(
  state: WidgetState,
  t: Translator,
  displayLanguage: EffectiveLanguage = detectLanguage(state.language),
): string {
  return `
      <style id="a11y-widget-style"></style>
      <div id="wrapper" class="wrapper">
        <button
          id="a11y-trigger"
          class="trigger-btn"
          data-i18n-label="openSettings"
          aria-label="${t("openSettings")}"
          aria-expanded="false"
          aria-controls="a11y-panel"
          data-i18n-title="widgetTitle"
          title="${t("widgetTitle")}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" aria-hidden="true" focusable="false">
            <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="4"/>
            <circle cx="32" cy="14" r="5" fill="currentColor"/>
            <path d="M20 30 h24 M32 18 v12 M24 42 l-4 12 M40 42 l4 12" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>
          </svg>
        </button>

        <div id="a11y-panel" class="panel hidden" data-simple-view="${state.simpleView}" role="dialog" data-i18n-label="settingsDialog" aria-label="${t("settingsDialog")}" tabindex="-1">
          <div class="panel-header">
            <div class="panel-heading">
              <span class="panel-title" data-i18n="settings">${t("settings")}</span>
              <span id="save-status" class="save-status" role="status" aria-live="polite" aria-atomic="true"></span>
              <span id="profile-status" class="save-status" role="status" aria-live="polite" aria-atomic="true"></span>
            </div>
            <button id="a11y-close" class="icon-btn" data-i18n-label="closePanel" aria-label="${t("closePanel")}" data-i18n-title="close" title="${t("close")}">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="panel-body">
            <div class="view-mode-switch" role="group" data-i18n-label="panelViewMode" aria-label="${t("panelViewMode")}">
              <button class="view-mode-btn" type="button" data-view-mode="simple" aria-pressed="${state.simpleView}" data-i18n="simpleView">${t("simpleView")}</button>
              <button class="view-mode-btn" type="button" data-view-mode="all" aria-pressed="${!state.simpleView}" data-i18n="allSettings">${t("allSettings")}</button>
            </div>
            <div id="speech-status" class="inline-status speech-status" role="status" aria-live="polite"></div>

            <label class="select-row language-row" for="language-select">
              ${text("language", t)}
              <select id="language-select" data-i18n-label="language" aria-label="${t("language")}">
                ${languageOptions(state, t, displayLanguage)}
              </select>
            </label>

            ${selectRow(state, t, {
              id: "widget-theme",
              labelKey: "widgetAppearance",
              setting: "widgetTheme",
              ariaKey: "widgetAppearance",
              extraClass: "widget-theme-row",
              options: [
                { value: "system", labelKey: "system" },
                { value: "light", labelKey: "light" },
                { value: "dark", labelKey: "dark" },
              ],
            })}

            <div class="settings-search">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/>
                <path d="m14.5 14.5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <input id="settings-search" type="search" data-i18n-placeholder="searchSettings" placeholder="${t("searchSettings")}" data-i18n-label="searchSettings" aria-label="${t("searchSettings")}" autocomplete="off">
            </div>
            <p id="settings-search-empty" class="settings-search-empty" role="status" aria-live="polite" aria-atomic="true" hidden data-i18n="noSettingsFound">${t("noSettingsFound")}</p>

            <nav class="tabs" role="tablist" data-i18n-label="settingsCategories" aria-label="${t("settingsCategories")}">
              <button class="tab" role="tab" aria-selected="false" aria-controls="tab-display" id="btn-display" tabindex="-1" data-i18n="display">${t("display")}</button>
              <button class="tab active" role="tab" aria-selected="true" aria-controls="tab-reading" id="btn-reading" tabindex="0" data-i18n="readingAids">${t("readingAids")}</button>
            </nav>

            <div class="tab-panel hidden" id="simple-profile-options">
              <div class="section-label" data-i18n="presets">${t("presets")}</div>
              <div class="profile-grid">
                <button class="profile-btn" data-profile="vision" aria-pressed="${state.profile === "vision"}" data-i18n-label="visualImpairment" aria-label="${t("visualImpairment")}" aria-describedby="profile-tooltip-vision">
                  <span class="profile-icon">👁</span><span class="profile-name" data-i18n="visualImpairment">${t("visualImpairment")}</span><span class="profile-tooltip" id="profile-tooltip-vision" role="tooltip" data-i18n="visualImpairmentDescription">${t("visualImpairmentDescription")}</span>
                </button>
                <button class="profile-btn" data-profile="dyslexie" aria-pressed="${state.profile === "dyslexie"}" data-i18n-label="dyslexia" aria-label="${t("dyslexia")}" aria-describedby="profile-tooltip-dyslexie">
                  <span class="profile-icon">📖</span><span class="profile-name" data-i18n="dyslexia">${t("dyslexia")}</span><span class="profile-tooltip" id="profile-tooltip-dyslexie" role="tooltip" data-i18n="dyslexiaDescription">${t("dyslexiaDescription")}</span>
                </button>
                <button class="profile-btn" data-profile="adhs" aria-pressed="${state.profile === "adhs"}" data-i18n-label="adhdMode" aria-label="${t("adhdMode")}" aria-describedby="profile-tooltip-adhs">
                  <span class="profile-icon">🧠</span><span class="profile-name" data-i18n="adhdMode">${t("adhdMode")}</span><span class="profile-tooltip" id="profile-tooltip-adhs" role="tooltip" data-i18n="adhdModeDescription">${t("adhdModeDescription")}</span>
                </button>
                <button class="profile-btn" data-profile="motor" aria-pressed="${state.profile === "motor"}" data-i18n-label="motorSkills" aria-label="${t("motorSkills")}" aria-describedby="profile-tooltip-motor">
                  <span class="profile-icon">🖱</span><span class="profile-name" data-i18n="motorSkills">${t("motorSkills")}</span><span class="profile-tooltip" id="profile-tooltip-motor" role="tooltip" data-i18n="motorSkillsDescription">${t("motorSkillsDescription")}</span>
                </button>
                <button class="profile-btn" data-profile="kognitiv" aria-pressed="${state.profile === "kognitiv"}" data-i18n-label="cognitive" aria-label="${t("cognitive")}" aria-describedby="profile-tooltip-kognitiv">
                  <span class="profile-icon">💡</span><span class="profile-name" data-i18n="cognitive">${t("cognitive")}</span><span class="profile-tooltip" id="profile-tooltip-kognitiv" role="tooltip" data-i18n="cognitiveDescription">${t("cognitiveDescription")}</span>
                </button>
                <button class="profile-btn" data-profile="epilepsie" aria-pressed="${state.profile === "epilepsie"}" data-i18n-label="reduceMotionProfile" aria-label="${t("reduceMotionProfile")}" aria-describedby="profile-tooltip-epilepsie">
                  <span class="profile-icon">⚡</span><span class="profile-name" data-i18n="reduceMotionProfile">${t("reduceMotionProfile")}</span><span class="profile-tooltip" id="profile-tooltip-epilepsie" role="tooltip" data-i18n="reduceMotionProfileDescription">${t("reduceMotionProfileDescription")}</span>
                </button>
              </div>
              <div id="profile-description" class="profile-description" data-visible="false" aria-hidden="true">${t("profileDescriptionHint")}</div>
              ${toggleRow(state, t, { labelKey: "largeTargets", setting: "largeTargets", ariaKey: "largeTargets" })}
            </div>

            <div id="simple-view-options" class="simple-view-options">
              ${rangeRow(state, t, { id: "simple-text-size", labelKey: "textSize", setting: "textSize", ariaKey: "textSize", min: 60, max: 400, step: 10 })}
              ${rangeRow(state, t, { id: "simple-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeight", min: 60, max: 220, step: 5 })}
              <div class="section-label" data-i18n="contrast">${t("contrast")}</div>
              <div class="contrast-grid">
                <button class="contrast-btn${state.contrast === "normal" ? " active" : ""}" data-contrast="normal" aria-pressed="${state.contrast === "normal"}" data-i18n="normal">${t("normal")}</button>
                <button class="contrast-btn${state.contrast === "dark" ? " active" : ""}" data-contrast="dark" aria-pressed="${state.contrast === "dark"}" data-i18n="dark">${t("dark")}</button>
                <button class="contrast-btn${state.contrast === "light" ? " active" : ""}" data-contrast="light" aria-pressed="${state.contrast === "light"}" data-i18n="light">${t("light")}</button>
                <button class="contrast-btn${state.contrast === "high" ? " active" : ""}" data-contrast="high" aria-pressed="${state.contrast === "high"}" data-i18n="highContrast">${t("highContrast")}</button>
              </div>
              ${toggleRow(state, t, { labelKey: "keyboardNavigation", setting: "keyboardNavigation", ariaKey: "keyboardNavigation", descriptionKey: "keyboardNavigationDescription" })}
              ${toggleRow(state, t, { labelKey: "stopAnimations", setting: "reduceDistractions", ariaKey: "stopAnimations" })}
              <div class="section-label" data-i18n="readAloud">${t("readAloud")}</div>
              <div class="action-row">
                <button class="action-btn" type="button" data-speech="play" data-i18n-label="readAloud" aria-label="${t("readAloud")}" data-i18n="readAloud">${t("readAloud")}</button>
                <button class="action-btn" type="button" data-speech="pause" data-i18n-label="pauseReading" aria-label="${t("pauseReading")}" data-i18n="pause">${t("pause")}</button>
                <button class="action-btn" type="button" data-speech="stop" data-i18n-label="stopReading" aria-label="${t("stopReading")}" data-i18n="stop">${t("stop")}</button>
              </div>
              <p class="speech-hint" data-i18n="speechStartHint">${t("speechStartHint")}</p>
            </div>

            <div class="tab-panel hidden" id="tab-display" role="tabpanel" aria-labelledby="btn-display">
              <div class="section-label" data-i18n="contrast">${t("contrast")}</div>
              <div class="contrast-grid">
                <button class="contrast-btn${state.contrast === "normal" ? " active" : ""}" data-contrast="normal" aria-pressed="${state.contrast === "normal"}" data-i18n="normal">${t("normal")}</button>
                <button class="contrast-btn${state.contrast === "dark" ? " active" : ""}" data-contrast="dark" aria-pressed="${state.contrast === "dark"}" data-i18n="dark">${t("dark")}</button>
                <button class="contrast-btn${state.contrast === "light" ? " active" : ""}" data-contrast="light" aria-pressed="${state.contrast === "light"}" data-i18n="light">${t("light")}</button>
                <button class="contrast-btn${state.contrast === "high" ? " active" : ""}" data-contrast="high" aria-pressed="${state.contrast === "high"}" data-i18n="highContrast">${t("highContrast")}</button>
              </div>

              ${stepper(state, t, { setting: "textSize", labelKey: "textSize", downKey: "decreaseTextSize", upKey: "increaseTextSize", resetKey: "resetTextSize" })}
              ${stepper(state, t, { setting: "lineHeight", labelKey: "lineHeight", downKey: "decreaseLineHeight", upKey: "increaseLineHeight", resetKey: "resetLineHeight" })}
              ${stepper(state, t, { setting: "letterSpacing", labelKey: "letterSpacing", downKey: "decreaseLetterSpacing", upKey: "increaseLetterSpacing", resetKey: "resetLetterSpacing" })}

              <div class="section-label" data-i18n="textAlign">${t("textAlign")}</div>
              <div class="align-row">
                ${ALIGN_OPTIONS.map(
                  (option) =>
                    `<button class="align-btn${String(state.textAlign) === option.value ? " active" : ""}" data-align="${option.value}" aria-pressed="${String(state.textAlign) === option.value}" data-i18n="${option.labelKey}">${t(option.labelKey)}</button>`,
                ).join("")}
              </div>
            </div>

            <div class="tab-panel" id="tab-reading" role="tabpanel" aria-labelledby="btn-reading">
              <details class="profile-disclosure" data-profile-settings="general">
                <summary data-i18n="generalReadingAids">${t("generalReadingAids")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  <div class="section-label" data-i18n="reading">${t("reading")}</div>
                  ${rangeRow(state, t, { id: "general-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSize", min: 60, max: 400, step: 10 })}
                  ${toggleRow(state, t, { labelKey: "readingProgress", setting: "readingProgress", ariaKey: "showReadingProgress" })}
                  ${toggleRow(state, t, { labelKey: "showReadingTime", setting: "readingTime", ariaKey: "showReadingTime" })}
                  <div id="reading-time-row" class="info-row"><span data-i18n="estimatedReadingTime">${t("estimatedReadingTime")}</span><strong id="reading-time">${t("calculating")}</strong></div>

                  <div class="section-label" data-i18n="focusTools">${t("focusTools")}</div>
                  ${toggleRow(state, t, { labelKey: "readingRuler", setting: "readingRuler", ariaKey: "enableReadingRuler" })}
                  ${selectRow(state, t, {
                    id: "ruler-movement",
                    labelKey: "rulerMovement",
                    setting: "rulerMovement",
                    ariaKey: "rulerMovement",
                    options: [
                      { value: "snap", labelKey: "snapToLines" },
                      { value: "pointer", labelKey: "followPointer" },
                    ],
                  })}

                  <div class="section-label" data-i18n="visualReadingAids">${t("visualReadingAids")}</div>
                  ${toggleRow(state, t, { labelKey: "highlightLinks", setting: "linkHighlight", ariaKey: "highlightLinks", extraClass: "link-highlight-setting" })}
                  ${toggleRow(state, t, { labelKey: "markHeadings", setting: "headingHighlight", ariaKey: "markHeadings" })}
                  ${toggleRow(state, t, { labelKey: "grayscale", setting: "grayscale", ariaKey: "enableGrayscale" })}
                  ${toggleRow(state, t, { labelKey: "readingMagnifier", setting: "readingMagnifier", ariaKey: "enableReadingMagnifier" })}

                  ${selectRow(state, t, {
                    id: "widget-position",
                    labelKey: "widgetPosition",
                    setting: "widgetPosition",
                    ariaKey: "widgetPosition",
                    options: [
                      { value: "bottom-left", labelKey: "positionBottomLeft" },
                      {
                        value: "bottom-right",
                        labelKey: "positionBottomRight",
                      },
                      { value: "top-left", labelKey: "positionTopLeft" },
                      { value: "top-right", labelKey: "positionTopRight" },
                    ],
                  })}
                  ${toggleRow(state, t, {
                    labelKey: "closePanelOnOutsideClick",
                    setting: "closeOnOutsideClick",
                    ariaKey: "closePanelOnOutsideClick",
                  })}

                  <div class="section-label" data-i18n="readAloud">${t("readAloud")}</div>
                  <div class="action-row">
                    <button class="action-btn" type="button" data-speech="play" data-i18n-label="readAloud" aria-label="${t("readAloud")}" data-i18n="readAloud">${t("readAloud")}</button>
                    <button class="action-btn" type="button" data-speech="pause" data-i18n-label="pauseReading" aria-label="${t("pauseReading")}" data-i18n="pause">${t("pause")}</button>
                    <button class="action-btn" type="button" data-speech="stop" data-i18n-label="stopReading" aria-label="${t("stopReading")}" data-i18n="stop">${t("stop")}</button>
                  </div>
                  <p class="speech-hint" data-i18n="speechStartHint">${t("speechStartHint")}</p>
                  ${selectRow(state, t, { id: "speech-voice", labelKey: "speechVoice", setting: "speechVoice", ariaKey: "speechVoice", options: [{ value: "auto", labelKey: "speechVoiceAutomatic" }] })}
                  ${rangeRow(state, t, { id: "speech-rate", labelKey: "speechRate", setting: "speechRate", ariaKey: "speechRate", min: 0.7, max: 1.5, step: 0.1 })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="vision">
                <summary data-i18n="visualImpairment">${t("visualImpairment")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${rangeRow(state, t, { id: "vision-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSizeVisual", min: 80, max: 400, step: 5 })}
                  ${rangeRow(state, t, { id: "vision-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeightVisual", min: 100, max: 220, step: 5 })}
                  ${rangeRow(state, t, { id: "vision-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacingVisual", min: 100, max: 180, step: 5 })}
                  ${selectRow(state, t, { id: "vision-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFontVisual", options: FONT_OPTIONS })}
                  ${toggleRow(state, t, { labelKey: "highlightLinks", setting: "linkHighlight", ariaKey: "visualHighlightLinks" })}
                  ${toggleRow(state, t, { labelKey: "highlightHeadings", setting: "headingHighlight", ariaKey: "visualHighlightHeadings" })}
                  ${toggleRow(state, t, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "visualLimitLines" })}
                  ${toggleRow(state, t, { labelKey: "grayscale", setting: "grayscale", ariaKey: "visualGrayscale" })}
                  ${toggleRow(state, t, { labelKey: "readingMagnifier", setting: "readingMagnifier", ariaKey: "enableReadingMagnifier" })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="dyslexie">
                <summary data-i18n="dyslexiaSettings">${t("dyslexiaSettings")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${selectRow(state, t, { id: "dyslexie-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "dyslexiaFont", options: DYSLEXIA_FONT_OPTIONS })}
                  ${rangeRow(state, t, { id: "dyslexie-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSize", min: 80, max: 200, step: 10 })}
                  ${rangeRow(state, t, { id: "dyslexie-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeight", min: 100, max: 220, step: 10 })}
                  ${rangeRow(state, t, { id: "dyslexie-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacing", min: 100, max: 180, step: 5 })}
                  ${rangeRow(state, t, { id: "dyslexie-word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacing", min: 80, max: 180, step: 5 })}
                  ${toggleRow(state, t, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "limitLongLines" })}
                  ${selectRow(state, t, {
                    id: "dyslexie-background",
                    labelKey: "backgroundColor",
                    setting: "colorTheme",
                    ariaKey: "backgroundColor",
                    options: [
                      { value: "normal", labelKey: "default" },
                      { value: "cream", labelKey: "cream" },
                      { value: "lightblue", labelKey: "lightBlue" },
                    ],
                  })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="kognitiv">
                <summary data-i18n="cognitiveSettings">${t("cognitiveSettings")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${selectRow(state, t, { id: "kognitiv-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFontCognitive", options: FONT_OPTIONS })}
                  ${rangeRow(state, t, { id: "kognitiv-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSizeCognitive", min: 80, max: 200, step: 10 })}
                  ${rangeRow(state, t, { id: "kognitiv-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeightCognitive", min: 100, max: 220, step: 10 })}
                  ${rangeRow(state, t, { id: "kognitiv-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacingCognitive", min: 100, max: 180, step: 5 })}
                  ${rangeRow(state, t, { id: "kognitiv-word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacingCognitive", min: 80, max: 180, step: 5 })}
                  ${selectRow(state, t, { id: "kognitiv-text-align", labelKey: "textAlign", setting: "textAlign", ariaKey: "textAlignCognitive", options: ALIGN_OPTIONS })}
                  ${toggleRow(state, t, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "limitLongLines" })}
                  ${toggleRow(state, t, { labelKey: "stopAnimations", setting: "reduceDistractions", ariaKey: "stopAnimationsCognitive" })}
                  ${toggleRow(state, t, { labelKey: "calmNotices", setting: "calmNotifications", ariaKey: "calmNotices" })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="adhs">
                <summary data-i18n="adhdMode">${t("adhdMode")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  <div class="section-label" data-i18n="orientation">${t("orientation")}</div>
                  ${toggleRow(state, t, { labelKey: "focusMask", setting: "focusMode", ariaKey: "enableFocusMask" })}
                  ${rangeRow(state, t, { id: "ruler-height", labelKey: "maskHeight", setting: "rulerHeight", ariaKey: "maskHeight", min: 60, max: 240, step: 10 })}

                  <div class="section-label" data-i18n="distractions">${t("distractions")}</div>
                  ${toggleRow(state, t, { labelKey: "stopAnimations", setting: "reduceDistractions", ariaKey: "stopAnimations" })}
                  ${toggleRow(state, t, { labelKey: "hideBanners", setting: "hideDistractions", ariaKey: "hideBanners" })}

                  <div class="section-label" data-i18n="reading">${t("reading")}</div>
                  ${toggleRow(state, t, { labelKey: "bionicReading", setting: "bionicReading", ariaKey: "enableBionicReading" })}
                  ${selectRow(state, t, { id: "reading-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFont", options: ADHD_FONT_OPTIONS })}
                  ${rangeRow(state, t, { id: "word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacing", min: 80, max: 180, step: 5 })}
                  ${toggleRow(state, t, { labelKey: "limitWidth60", setting: "constrainLineWidth", ariaKey: "limitWidth60" })}
                  ${toggleRow(state, t, { labelKey: "highlightCurrentParagraph", setting: "highlightParagraph", ariaKey: "highlightCurrentParagraph" })}
                  ${toggleRow(state, t, { labelKey: "highlightSentenceWhileReading", setting: "highlightSentence", ariaKey: "highlightSentenceWhileReading" })}

                  <div class="section-label" data-i18n="readingTimeAndTimer">${t("readingTimeAndTimer")}</div>
                  ${toggleRow(state, t, { labelKey: "enableFocusTimer", setting: "pomodoroEnabled", ariaKey: "enableFocusTimer" })}
                  <div id="timer-controls"${state.pomodoroEnabled ? "" : " hidden"}>
                    <div class="timer-settings">
                      <label for="pomodoro-minutes" data-i18n="focusMinutes">${t("focusMinutes")}</label>
                      <div class="timer-duration-input">
                        <input id="pomodoro-minutes" type="number" min="0" max="90" data-setting="pomodoroMinutes" value="${String(state.pomodoroMinutes).padStart(2, "0")}" data-i18n-label="focusMinutes" aria-label="${t("focusMinutes")}">
                        <span class="timer-duration-separator" aria-hidden="true">:</span>
                        <input id="pomodoro-seconds" type="number" min="0" max="59" step="1" data-setting="pomodoroSeconds" value="${String(state.pomodoroSeconds).padStart(2, "0")}" data-i18n-label="focusSeconds" aria-label="${t("focusSeconds")}">
                      </div>
                      <label for="break-minutes" data-i18n="breakMinutes">${t("breakMinutes")}</label>
                      <div class="timer-duration-input">
                        <input id="break-minutes" type="number" min="0" max="30" data-setting="breakMinutes" value="${String(state.breakMinutes).padStart(2, "0")}" data-i18n-label="breakMinutes" aria-label="${t("breakMinutes")}">
                        <span class="timer-duration-separator" aria-hidden="true">:</span>
                        <input id="break-seconds" type="number" min="0" max="59" step="1" data-setting="breakSeconds" value="${String(state.breakSeconds).padStart(2, "0")}" data-i18n-label="breakSeconds" aria-label="${t("breakSeconds")}">
                      </div>
                    </div>
                    <div class="action-row">
                      <button class="action-btn" type="button" data-timer="start" data-i18n="start">${t("start")}</button>
                      <button class="action-btn" type="button" data-timer="pause" data-i18n="pause">${t("pause")}</button>
                      <button class="action-btn" type="button" data-timer="reset" data-i18n="reset">${t("reset")}</button>
                    </div>
                    <div id="timer-status" class="inline-status" role="timer" aria-live="off">${String(state.pomodoroMinutes).padStart(2, "0")}:${String(state.pomodoroSeconds).padStart(2, "0")} ${t("focus")}</div>
                    <div id="timer-notice" class="calm-notice" role="status" aria-live="polite" hidden>
                      <span id="timer-notice-text"></span>
                      <button type="button" data-dismiss="timer-notice" data-i18n-label="closeNotice" aria-label="${t("closeNotice")}" data-i18n="close">${t("close")}</button>
                    </div>
                    ${toggleRow(state, t, { labelKey: "timerTone", setting: "timerSound", ariaKey: "timerTone" })}
                  </div>

                  <div class="section-label" data-i18n="summaryStructure">${t("summaryStructure")}</div>
                  ${toggleRow(state, t, { labelKey: "showOutline", setting: "summaryMode", ariaKey: "showOutline" })}
                  <div id="page-outline" class="page-outline" hidden></div>
                  ${toggleRow(state, t, { labelKey: "collapsibleParagraphs", setting: "collapseLongParagraphs", ariaKey: "collapsibleParagraphs" })}

                  <div class="section-label" data-i18n="calmAppearance">${t("calmAppearance")}</div>
                  ${selectRow(state, t, {
                    id: "color-theme",
                    labelKey: "colorScheme",
                    setting: "colorTheme",
                    ariaKey: "colorScheme",
                    options: [
                      { value: "normal", labelKey: "default" },
                      { value: "soft", labelKey: "muted" },
                      { value: "sepia", labelKey: "sepia" },
                      { value: "dark", labelKey: "dark" },
                      { value: "cream", labelKey: "cream" },
                      { value: "lightblue", labelKey: "lightBlue" },
                    ],
                  })}
                  ${toggleRow(state, t, { labelKey: "reduceSaturation", setting: "reducedSaturation", ariaKey: "reduceSaturation" })}
                  ${toggleRow(state, t, { labelKey: "calmNotices", setting: "calmNotifications", ariaKey: "calmNotices" })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="motor">
                <summary data-i18n="motorSkills">${t("motorSkills")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${toggleRow(state, t, { labelKey: "largeCursor", setting: "largeCursor", ariaKey: "largeCursor" })}
                  ${toggleRow(state, t, { labelKey: "strongFocusRing", setting: "strongFocusRing", ariaKey: "strongFocusRing" })}
                  ${toggleRow(state, t, { labelKey: "targetSpacing", setting: "targetSpacing", ariaKey: "targetSpacing" })}
                  ${toggleRow(state, t, { labelKey: "doubleClickProtection", setting: "doubleClickProtection", ariaKey: "doubleClickProtection" })}
                  ${toggleRow(state, t, { labelKey: "dwellClick", setting: "dwellClick", ariaKey: "dwellClick" })}
                  ${rangeRow(state, t, { id: "dwell-time", labelKey: "dwellTime", setting: "dwellTime", ariaKey: "dwellTime", min: 500, max: 3000, step: 100 })}
                </div>
              </details>
            </div>
            <button id="reset-all" class="reset-all-btn" type="button" data-i18n="resetEverything">${t("resetEverything")}</button>
          </div>
        </div>
        <div id="timer-floating-status" class="timer-floating-status" hidden>
          <span id="timer-floating-text" role="timer" aria-live="off"></span>
          <button id="timer-floating-pause" class="action-btn timer-floating-pause" type="button" data-timer="pause" data-i18n-label="pause" aria-label="${t("pause")}" data-i18n-title="pause" title="${t("pause")}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
      <div id="reading-progress" class="reading-progress" role="progressbar" data-i18n-label="readingProgress" aria-label="${t("readingProgress")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="${t("readingProgressPercentAria", { percent: 0 })}">
        <div class="reading-progress-fill" id="reading-progress-fill"></div>
        <span class="reading-progress-label" id="reading-progress-label">${t("readingProgressLabel")}</span>
      </div>
      <div id="focus-mask-overlay" class="focus-mask-overlay" aria-hidden="true"></div>
      <div id="reading-ruler" class="reading-ruler" aria-hidden="true"></div>
      <div id="reading-magnifier" class="reading-magnifier" aria-hidden="true">
        <span class="reading-magnifier-title" data-i18n="magnifierTitle">${t("magnifierTitle")}</span>
        <div id="reading-magnifier-viewport" class="reading-magnifier-viewport">
          <div id="reading-magnifier-content" class="reading-magnifier-content"></div>
        </div>
      </div>
    `;
}
