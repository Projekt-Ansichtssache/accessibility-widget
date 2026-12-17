import { DEFAULTS, STEPPERS } from "../core/config";
import {
  getState,
  setSetting,
  setValidatedSetting,
  toggleBooleanSetting,
} from "../core/state";
import { isLocaleCode } from "../i18n";
import { PROFILE_PRESETS } from "../presets/accessibility";
import type { Language, ProfileId, WidgetContext, WidgetState } from "../types";

export interface ControlsHooks {
  applyChange(): void;
  onViewModeChange(mode: "simple" | "all"): void;
  onLanguageChange(language: Language): void;
  onReset(): void;
  onProfileChange(profileName: string, enabled: boolean): void;
  onPresetApplied(scrollTarget: HTMLElement | null): void;
  onSpeech(action: "play" | "pause" | "stop"): void;
  onTimer(action: "start" | "pause" | "reset"): void;
  onTimerSettingChange(): void;
  onTimerSoundChange(): void;
  onDismissNotice(): void;
}

/** Wires all interactive controls in the panel to the typed state store. */
export function setupControls(ctx: WidgetContext, hooks: ControlsHooks): void {
  const { shadow } = ctx;

  /** Manual edits keep the applied values but stop advertising a preset. */
  function markProfileCustom(): void {
    if (getState().profile !== null) setSetting("profile", null);
  }

  const searchInput =
    shadow.querySelector<HTMLInputElement>("#settings-search");
  const searchEmpty = shadow.querySelector<HTMLElement>(
    "#settings-search-empty",
  );
  const panel = shadow.querySelector<HTMLElement>("#a11y-panel");
  const viewModeButtons = Array.from(
    shadow.querySelectorAll<HTMLButtonElement>("[data-view-mode]"),
  );
  const tabButtons = Array.from(
    shadow.querySelectorAll<HTMLButtonElement>("button.tab"),
  );
  const tabPanels = Array.from(
    shadow.querySelectorAll<HTMLElement>(".tab-panel"),
  );
  const originalDetails = new Map<HTMLDetailsElement, boolean>();
  const searchableSelector =
    ".profile-btn, .toggle-row, .range-row, .select-row, .stepper-row, " +
    ".contrast-btn, .align-btn, .action-row, .timer-settings, .info-row, " +
    ".section-label, .profile-disclosure > summary";

  viewModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.viewMode;
      if (mode !== "simple" && mode !== "all") return;
      setSetting("simpleView", mode === "simple");
      hooks.applyChange();
      hooks.onViewModeChange(mode);
    });
  });

  function updateSearchEmpty(noResults: boolean): void {
    if (!searchEmpty) return;

    if (noResults && searchEmpty.hidden) {
      searchEmpty.hidden = false;
      searchEmpty.textContent = ctx.t("noSettingsFound");
    } else if (!noResults && !searchEmpty.hidden) {
      searchEmpty.textContent = "";
      searchEmpty.hidden = true;
    }
  }

  searchInput?.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    panel?.classList.toggle("searching", Boolean(query));

    if (!query) {
      updateSearchEmpty(false);
      tabButtons.forEach((button) => {
        button.hidden = false;
      });
      tabPanels.forEach((panel) => {
        panel.hidden = false;
      });
      shadow
        .querySelectorAll<HTMLElement>(searchableSelector)
        .forEach((element) => {
          element.hidden = false;
        });
      shadow
        .querySelectorAll<HTMLDetailsElement>(".profile-disclosure")
        .forEach((details) => {
          details.hidden = false;
          details.open = originalDetails.get(details) ?? false;
        });

      const activeTab = tabButtons.find((button) =>
        button.classList.contains("active"),
      );
      tabPanels.forEach((panel) => {
        panel.classList.toggle(
          "hidden",
          panel.id !== activeTab?.getAttribute("aria-controls"),
        );
      });
      return;
    }

    const candidates = Array.from(
      shadow.querySelectorAll<HTMLElement>(searchableSelector),
    );
    const matches = new Set<HTMLElement>();

    candidates.forEach((candidate) => {
      const haystack =
        `${candidate.textContent ?? ""} ${candidate.getAttribute("aria-label") ?? ""}`.toLocaleLowerCase();
      const matched = haystack.includes(query);
      candidate.hidden = !matched;
      if (matched) matches.add(candidate);
    });

    shadow
      .querySelectorAll<HTMLDetailsElement>(".profile-disclosure")
      .forEach((details) => {
        if (!originalDetails.has(details)) {
          originalDetails.set(details, details.open);
        }
        const summary = details.querySelector<HTMLElement>("summary");
        const summaryMatched =
          summary &&
          `${summary.textContent ?? ""} ${summary.getAttribute("aria-label") ?? ""}`
            .toLocaleLowerCase()
            .includes(query);
        const childMatches = candidates.filter(
          (candidate) => details.contains(candidate) && matches.has(candidate),
        );

        const matched = Boolean(summaryMatched) || childMatches.length > 0;
        details.hidden = !matched;
        if (matched) details.open = true;
        if (summaryMatched) {
          candidates.forEach((candidate) => {
            if (details.contains(candidate)) {
              candidate.hidden = false;
              matches.add(candidate);
            }
          });
        }
      });

    tabButtons.forEach((button) => {
      button.hidden = false;
    });

    let firstMatchingPanel: HTMLElement | null = null;
    tabPanels.forEach((panel) => {
      const tabButton = tabButtons.find(
        (button) => button.getAttribute("aria-controls") === panel.id,
      );
      const tabMatches = tabButton
        ? `${tabButton.textContent ?? ""}`.toLocaleLowerCase().includes(query)
        : false;
      const hasMatch =
        tabMatches ||
        Array.from(
          panel.querySelectorAll<HTMLElement>(searchableSelector),
        ).some((candidate) => matches.has(candidate));
      panel.hidden = !hasMatch;
      panel.classList.toggle("hidden", !hasMatch);
      if (hasMatch && !firstMatchingPanel) firstMatchingPanel = panel;
    });

    const matchingTabButton = firstMatchingPanel
      ? tabButtons.find(
          (button) =>
            button.getAttribute("aria-controls") === firstMatchingPanel?.id,
        )
      : undefined;
    if (matchingTabButton) {
      tabButtons.forEach((button) => {
        const active = button === matchingTabButton;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
        button.setAttribute("tabindex", active ? "0" : "-1");
      });
    }

    updateSearchEmpty(firstMatchingPanel === null);
  });

  ctx.shadow
    .querySelector<HTMLSelectElement>("#language-select")
    ?.addEventListener("change", (event) => {
      const value = (event.currentTarget as HTMLSelectElement).value;
      const language: Language =
        value === "auto" || isLocaleCode(value) ? value : "auto";
      setSetting("language", language);
      hooks.onLanguageChange(language);
    });

  shadow
    .querySelectorAll<HTMLButtonElement>(".profile-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const profile = button.dataset.profile as ProfileId | undefined;
        if (!profile) return;
        const profileName =
          button
            .querySelector<HTMLElement>(".profile-name")
            ?.textContent?.trim() || profile;
        const preset = PROFILE_PRESETS[profile];
        const state = getState();

        if (preset) {
          if (state.profile === profile) {
            Object.keys(preset).forEach((key) => {
              Object.assign(state, {
                [key]: DEFAULTS[key as keyof typeof DEFAULTS],
              });
            });
            state.profile = null;
          } else {
            const previous = state.profile
              ? PROFILE_PRESETS[state.profile]
              : undefined;
            if (previous) {
              const newKeys = new Set(Object.keys(preset));
              Object.keys(previous).forEach((key) => {
                if (!newKeys.has(key)) {
                  Object.assign(state, {
                    [key]: DEFAULTS[key as keyof typeof DEFAULTS],
                  });
                }
              });
            }
            state.profile = profile;
            Object.assign(state, preset);
          }
        } else {
          const previous = state.profile
            ? PROFILE_PRESETS[state.profile]
            : undefined;
          if (previous) {
            Object.keys(previous).forEach((key) => {
              Object.assign(state, {
                [key]: DEFAULTS[key as keyof typeof DEFAULTS],
              });
            });
          }
          state.profile = state.profile === profile ? null : profile;
        }

        shadow
          .querySelectorAll<HTMLElement>("[data-profile-settings]")
          .forEach((details) => {
            details.toggleAttribute("open", false);
          });

        hooks.applyChange();
        hooks.onProfileChange(profileName, state.profile === profile);
        if (preset && state.profile === profile) hooks.onPresetApplied(null);
      });
    });

  shadow
    .querySelector<HTMLButtonElement>("#reset-all")
    ?.addEventListener("click", hooks.onReset);

  shadow
    .querySelectorAll<HTMLButtonElement>("button[data-speech]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.speech;
        if (action === "play" || action === "pause" || action === "stop")
          hooks.onSpeech(action);
      });
    });

  shadow
    .querySelectorAll<HTMLButtonElement>("button[data-timer]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.timer;
        if (action === "start" || action === "pause" || action === "reset")
          hooks.onTimer(action);
      });
    });

  shadow
    .querySelector<HTMLButtonElement>('[data-dismiss="timer-notice"]')
    ?.addEventListener("click", hooks.onDismissNotice);

  shadow
    .querySelectorAll<HTMLButtonElement>(".contrast-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.contrast;
        if (
          value === "normal" ||
          value === "dark" ||
          value === "light" ||
          value === "high"
        ) {
          setSetting("contrast", value);
          markProfileCustom();
          hooks.applyChange();
        }
      });
    });

  shadow
    .querySelectorAll<HTMLButtonElement>(".stepper-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const [rawKey, action] = (button.dataset.action ?? "").split("-");
        if (
          rawKey !== "textSize" &&
          rawKey !== "lineHeight" &&
          rawKey !== "letterSpacing"
        )
          return;
        const key = rawKey;
        const limits = STEPPERS[key];
        const current = getState()[key];

        if (action === "reset") setSetting(key, DEFAULTS[key]);
        else if (action === "up")
          setSetting(key, Math.min(current + limits.step, limits.max));
        else if (action === "down")
          setSetting(key, Math.max(current - limits.step, limits.min));
        else return;

        markProfileCustom();
        hooks.applyChange();
      });
    });

  shadow
    .querySelectorAll<HTMLButtonElement>(".range-stepper-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const [rawKey, action] = (button.dataset.action ?? "").split("-");
        if (!rawKey || !action) return;
        const input = shadow.querySelector<HTMLInputElement>(
          `input.range-control[data-setting="${rawKey}"]`,
        );
        if (!input) return;
        const min = Number(input.min) || 0;
        const max = Number(input.max) || 100;
        const step = Number(input.step) || 1;
        const current = Number(getState()[rawKey as keyof WidgetState]) || 0;
        if (action === "up") {
          setValidatedSetting(rawKey, Math.min(max, current + step));
        } else if (action === "down") {
          setValidatedSetting(rawKey, Math.max(min, current - step));
        } else {
          return;
        }
        markProfileCustom();
        hooks.applyChange();
      });
    });

  shadow.querySelectorAll<HTMLButtonElement>(".align-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.align;
      if (value === "standard" || value === "left" || value === "center") {
        setSetting("textAlign", value);
        markProfileCustom();
        hooks.applyChange();
      }
    });
  });

  shadow
    .querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-setting]")
    .forEach((input) => {
      const updateSetting = (): void => {
        const key = input.dataset.setting;
        if (!key) return;

        if (
          input instanceof HTMLInputElement &&
          (input.type === "range" || input.type === "number")
        ) {
          const numeric = Number(input.value);
          const min = input.min === "" ? numeric : Number(input.min);
          const max = input.max === "" ? numeric : Number(input.max);
          const bounded = Math.min(max, Math.max(min, numeric));
          const value =
            key === "pomodoroSeconds" || key === "breakSeconds"
              ? Math.trunc(bounded)
              : bounded;
          setValidatedSetting(key, value);
        } else {
          setValidatedSetting(key, input.value);
        }

        if (key === "widgetPosition") {
          setSetting("widgetPositionX", null);
          setSetting("widgetPositionY", null);
        }

        markProfileCustom();

        if (
          key === "pomodoroMinutes" ||
          key === "pomodoroSeconds" ||
          key === "breakMinutes" ||
          key === "breakSeconds"
        ) {
          hooks.onTimerSettingChange();
        }
        hooks.applyChange();
      };

      input.addEventListener(
        input instanceof HTMLInputElement && input.type === "range"
          ? "input"
          : "change",
        updateSetting,
      );
    });

  shadow
    .querySelectorAll<HTMLButtonElement>("button.toggle")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.toggle;
        if (!key) return;
        toggleBooleanSetting(key);
        markProfileCustom();
        if (key === "timerSound") hooks.onTimerSoundChange();
        if (key === "readingRuler" && !getState().readingRuler)
          setSetting("focusMode", false);
        hooks.applyChange();
      });
    });
}
