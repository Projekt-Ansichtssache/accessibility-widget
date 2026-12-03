import { DEFAULTS, STEPPERS } from "../core/config";
import {
  getState,
  setSetting,
  setValidatedSetting,
  toggleBooleanSetting,
} from "../core/state";
import { isLocaleCode } from "../i18n";
import { PROFILE_PRESETS } from "../presets/accessibility";
import type { Language, ProfileId, WidgetContext } from "../types";

export interface ControlsHooks {
  applyChange(): void;
  onLanguageChange(language: Language): void;
  onReset(): void;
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
        const preset = PROFILE_PRESETS[profile];
        const state = getState();

        if (preset) {
          if (state.profile !== profile) {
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
            state.profile = profile;
          }
          Object.assign(state, preset);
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

        let scrollTarget: HTMLElement | null = null;
        shadow
          .querySelectorAll<HTMLElement>("[data-profile-settings]")
          .forEach((details) => {
            details.toggleAttribute(
              "open",
              details.dataset.profileSettings === "general" ||
                details.dataset.profileSettings === profile,
            );
            if (details.hasAttribute("open")) scrollTarget = details;
          });

        hooks.applyChange();
        if (preset) hooks.onPresetApplied(scrollTarget);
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

        hooks.applyChange();
      });
    });

  shadow.querySelectorAll<HTMLButtonElement>(".align-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.align;
      if (value === "standard" || value === "left" || value === "center") {
        setSetting("textAlign", value);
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
        if (key === "timerSound") hooks.onTimerSoundChange();
        if (key === "readingRuler" && !getState().readingRuler)
          setSetting("focusMode", false);
        hooks.applyChange();
      });
    });
}
