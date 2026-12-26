import { CONFIG } from "../core/config";
import { onMotionPreferenceChange } from "../core/events";
import { detectLanguage } from "../core/language";
import {
  getState,
  resetState,
  saveState,
  setSaveStatusHandler,
  setSetting,
} from "../core/state";
import { createBionicReading } from "../features/bionic-reading";
import {
  createCollapsibleParagraphs,
  createPageOutline,
} from "../features/page-outline";
import { createDynamicContent } from "../features/dynamic-content";
import { createFocusMode } from "../features/focus-mode";
import { createKeyboardNavigation } from "../features/keyboard-navigation";
import { createMotorTargets } from "../features/motor-targets";
import { createDwellClick } from "../features/dwell-click";
import { createClickGuard } from "../features/click-guard";
import { createPomodoro } from "../features/pomodoro";
import { createReadingMagnifier } from "../features/reading-magnifier";
import { createReadingProgress } from "../features/reading-progress";
import { createReadingRuler } from "../features/reading-ruler";
import { createReadingTime } from "../features/reading-time";
import { createTextToSpeech } from "../features/text-to-speech";
import { applyTranslations, t as translate } from "../i18n";
import { widgetCSS } from "../styles/widget";
import type {
  EffectiveLanguage,
  GlobalStyleController,
  MotionController,
  WidgetContext,
  WidgetPosition,
} from "../types";
import {
  buildPanelMarkup,
  setupProfileTooltips,
  syncProfileButtons,
  syncViewMode,
  updateLanguageOptions,
} from "./panel";
import { setupControls } from "./controls";
import { setupTabs } from "./tabs";
import { setupWidgetTheme } from "./theme";

function get<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element)
    throw new Error(`Accessibility widget element missing: ${selector}`);
  return element;
}

export function syncWidgetPosition(
  host: HTMLElement,
  wrapper: HTMLElement,
  panel: HTMLElement,
  position: WidgetPosition,
  x: number | null = null,
  y: number | null = null,
  offsetX = CONFIG.offsetX,
  offsetY = CONFIG.offsetY,
): void {
  let opensDown = position.startsWith("top");
  let opensRight = position.endsWith("left");
  host.style.top = "0";
  host.style.right = "0";
  host.style.bottom = "0";
  host.style.left = "0";

  if (x !== null && y !== null) {
    const bounds = wrapper.getBoundingClientRect();
    const left = Math.round(
      Math.min(1, Math.max(0, x)) *
        Math.max(0, window.innerWidth - bounds.width),
    );
    const top = Math.round(
      Math.min(1, Math.max(0, y)) *
        Math.max(0, window.innerHeight - bounds.height),
    );
    opensDown = top + bounds.height / 2 < window.innerHeight / 2;
    opensRight = left + bounds.width / 2 < window.innerWidth / 2;

    wrapper.style.top = `${top}px`;
    wrapper.style.bottom = "";
    wrapper.style.left = `${left}px`;
    wrapper.style.right = "";
  } else {
    wrapper.style.top = opensDown ? `${offsetY}px` : "";
    wrapper.style.bottom = opensDown ? "" : `${offsetY}px`;
    wrapper.style.left = opensRight ? `${offsetX}px` : "";
    wrapper.style.right = opensRight ? "" : `${offsetX}px`;
  }

  panel.style.top = opensDown ? "70px" : "";
  panel.style.bottom = opensDown ? "" : "70px";
  panel.style.left = opensRight ? "0" : "";
  panel.style.right = opensRight ? "" : "0";
}

/** Creates the shadow-DOM widget and connects all feature controllers. */
export function createWidget(
  globalStyles: GlobalStyleController,
  motion: MotionController,
): void {
  document.getElementById(CONFIG.widgetId)?.remove();
  const host = document.createElement("div");
  host.id = CONFIG.widgetId;
  host.style.cssText = `position:fixed;inset:0;z-index:${CONFIG.zIndex};pointer-events:none;`;
  host.toggleAttribute("data-reduced-motion", motion.shouldReduceMotion());
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  const language = (): EffectiveLanguage => detectLanguage(getState().language);
  const t: WidgetContext["t"] = (key, params) =>
    translate(key, params, language());
  const ctx: WidgetContext = {
    host,
    shadow,
    getState,
    language,
    t,
    save: saveState,
    motion,
  };

  shadow.innerHTML = buildPanelMarkup(getState(), t, language());
  get<HTMLStyleElement>(shadow, "#a11y-widget-style").textContent = widgetCSS();
  applyTranslations(shadow, language());
  setupProfileTooltips(shadow);
  host.lang = language();

  setSaveStatusHandler((success) => {
    const status = shadow.getElementById("save-status");
    if (!status) return;
    status.textContent = t(success ? "saved" : "saveFailed");
    status.classList.remove("error");
    status.classList.toggle("visible", true);
    if (!success) status.classList.add("error");
  });

  const trigger = get<HTMLButtonElement>(shadow, "#a11y-trigger");
  const panel = get<HTMLElement>(shadow, "#a11y-panel");
  const wrapper = get<HTMLElement>(shadow, "#wrapper");
  const languageSelect = get<HTMLSelectElement>(shadow, "#language-select");
  const progress = createReadingProgress(
    get<HTMLElement>(shadow, "#reading-progress"),
    get<HTMLElement>(shadow, "#reading-progress-fill"),
    get<HTMLElement>(shadow, "#reading-progress-label"),
    getState,
    t,
  );
  const focusMask = createFocusMode(
    get<HTMLElement>(shadow, "#focus-mask-overlay"),
  );
  const ruler = createReadingRuler(
    get<HTMLElement>(shadow, "#reading-ruler"),
    focusMask,
    getState,
  );
  const magnifier = createReadingMagnifier(
    get<HTMLElement>(shadow, "#reading-magnifier"),
    get<HTMLElement>(shadow, "#reading-magnifier-viewport"),
    get<HTMLElement>(shadow, "#reading-magnifier-content"),
    getState,
  );
  const readingTime = createReadingTime(
    get<HTMLElement>(shadow, "#reading-time-row"),
    get<HTMLElement>(shadow, "#reading-time"),
    getState,
    t,
  );
  const pomodoro = createPomodoro(
    {
      controls: get<HTMLElement>(shadow, "#timer-controls"),
      status: get<HTMLElement>(shadow, "#timer-status"),
      floatingStatus: get<HTMLElement>(shadow, "#timer-floating-status"),
      floatingText: get<HTMLElement>(shadow, "#timer-floating-text"),
      floatingPauseButton: get<HTMLButtonElement>(
        shadow,
        "#timer-floating-pause",
      ),
      notice: get<HTMLElement>(shadow, "#timer-notice"),
      noticeText: get<HTMLElement>(shadow, "#timer-notice-text"),
    },
    getState,
    t,
  );
  const bionic = createBionicReading();
  const motorTargets = createMotorTargets(getState);
  const collapsible = createCollapsibleParagraphs(getState);
  const outline = createPageOutline(
    get<HTMLElement>(shadow, "#page-outline"),
    getState,
    motion,
  );
  const dynamic = createDynamicContent({
    getState,
    motion,
    textAdjustments: { applyDynamic: globalStyles.applyDynamic },
    bionic,
    collapsible,
    motorTargets,
    outline,
    readingTime,
  });
  const speech = createTextToSpeech(
    get<HTMLElement>(shadow, "#speech-status"),
    getState,
    t,
    dynamic.getCurrentParagraph,
  );
  const speechVoiceSelect = get<HTMLSelectElement>(shadow, "#speech-voice");

  function updateSpeechVoiceOptions(): void {
    const selected = getState().speechVoice;
    const options = [
      new Option(t("speechVoiceAutomatic"), "auto"),
      ...speech
        .getVoices()
        .filter((voice) => voice.localService && voice.voiceURI)
        .sort(
          (a, b) =>
            a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name),
        )
        .map(
          (voice) =>
            new Option(`${voice.name} (${voice.lang})`, voice.voiceURI),
        ),
    ];
    speechVoiceSelect.replaceChildren(...options);
    speechVoiceSelect.value = options.some(
      (option) => option.value === selected,
    )
      ? selected
      : "auto";
  }

  updateSpeechVoiceOptions();
  window.speechSynthesis?.addEventListener(
    "voiceschanged",
    updateSpeechVoiceOptions,
  );
  const tabs = setupTabs(shadow);
  const theme = setupWidgetTheme(host, getState);
  const keyboardNavigation = createKeyboardNavigation();
  const dwellClick = createDwellClick(getState);
  const clickGuard = createClickGuard(getState);

  function refreshDynamicText(): void {
    pomodoro.refreshText();
    readingTime.refreshText();
    progress.refreshText();
    speech.refreshText();
    globalStyles.apply();
  }

  function syncUI(): void {
    theme.update();
    syncWidgetPosition(
      host,
      wrapper,
      panel,
      getState().widgetPosition,
      getState().widgetPositionX,
      getState().widgetPositionY,
      CONFIG.offsetX,
      CONFIG.offsetY,
    );
    host.toggleAttribute("data-large-cursor", getState().largeCursor);
    host.toggleAttribute("data-strong-focus-ring", getState().strongFocusRing);
    host.toggleAttribute("data-target-spacing", getState().targetSpacing);
    host.toggleAttribute("data-large-targets", getState().largeTargets);
    keyboardNavigation.setEnabled(getState().keyboardNavigation);
    dwellClick.setEnabled(getState().dwellClick);
    clickGuard.setEnabled(getState().doubleClickProtection);
    updateLanguageOptions(languageSelect, getState(), language(), t);
    syncViewMode(shadow, getState().simpleView);
    syncProfileButtons(shadow, getState().profile);
    shadow
      .querySelectorAll<HTMLButtonElement>(".contrast-btn")
      .forEach((button) => {
        const active = button.dataset.contrast === getState().contrast;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    shadow.querySelectorAll<HTMLElement>(".stepper-value").forEach((value) => {
      const key = value.id.replace("-val", "") as
        "textSize" | "lineHeight" | "letterSpacing";
      value.textContent = `${getState()[key]}%`;
    });
    shadow
      .querySelectorAll<HTMLButtonElement>(".align-btn")
      .forEach((button) => {
        const active = button.dataset.align === getState().textAlign;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    shadow
      .querySelectorAll<HTMLButtonElement>("button.toggle")
      .forEach((button) => {
        const key = button.dataset.toggle as keyof ReturnType<typeof getState>;
        const on = !!getState()[key];
        button.setAttribute("aria-checked", String(on));
        button.classList.toggle("on", on);
      });
    shadow
      .querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-setting]")
      .forEach((input) => {
        const key = input.dataset.setting as keyof ReturnType<typeof getState>;
        const value = String(getState()[key]);
        input.value =
          key === "pomodoroMinutes" ||
          key === "pomodoroSeconds" ||
          key === "breakMinutes" ||
          key === "breakSeconds"
            ? value.padStart(2, "0")
            : value;
        shadow
          .querySelectorAll<HTMLOutputElement>(`[data-value-for="${key}"]`)
          .forEach((output) => {
            output.textContent =
              key === "speechRate"
                ? `${Number(getState()[key]).toFixed(1)}×`
                : key === "dwellTime"
                  ? `${String(getState()[key])} ms`
                  : `${String(getState()[key])}%`;
          });
      });
    shadow
      .querySelectorAll<HTMLInputElement>("input.range-control")
      .forEach((input) => {
        const key = input.dataset.setting;
        if (!key) return;
        const current =
          Number(getState()[key as keyof ReturnType<typeof getState>]) || 0;
        const min = Number(input.min) || 0;
        const max = Number(input.max) || 100;
        shadow
          .querySelectorAll<HTMLButtonElement>(
            `.range-stepper-btn[data-action="${key}-down"]`,
          )
          .forEach((button) => {
            button.disabled = current <= min;
          });
        shadow
          .querySelectorAll<HTMLButtonElement>(
            `.range-stepper-btn[data-action="${key}-up"]`,
          )
          .forEach((button) => {
            button.disabled = current >= max;
          });
      });

    readingTime.sync();
    pomodoro.sync();
    progress.update();
    magnifier.sync();
    ruler.update();
    dynamic.update();
    speech.syncHighlight();
  }

  function applyChange(): void {
    syncUI();
    globalStyles.apply();
    ctx.save();
  }

  function positionRulerOnVisibleText(): void {
    if (!getState().readingRuler && !getState().focusMode) return;

    const textElements = document.querySelectorAll<HTMLElement>(
      CONFIG.textSelectors,
    );
    for (const element of textElements) {
      if (!element.textContent?.trim() || element.closest(`#${CONFIG.widgetId}`))
        continue;

      const bounds = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      if (
        bounds.width <= 0 ||
        bounds.height <= 0 ||
        bounds.bottom <= 0 ||
        bounds.top >= window.innerHeight ||
        bounds.right <= 0 ||
        bounds.left >= window.innerWidth ||
        style.display === "none" ||
        style.visibility === "hidden"
      ) {
        continue;
      }

      const x = Math.min(
        window.innerWidth - 1,
        Math.max(1, bounds.left + bounds.width / 2),
      );
      const visibleTop = Math.max(0, bounds.top);
      const visibleBottom = Math.min(window.innerHeight, bounds.bottom);
      const y = Math.min(
        window.innerHeight - 1,
        Math.max(1, visibleTop + (visibleBottom - visibleTop) / 2),
      );
      ruler.position(x, y);
      return;
    }
  }

  setupControls(ctx, {
    applyChange,
    onViewModeChange: () => {
      if (!panel.classList.contains("searching")) {
        tabs.switchTab("btn-reading");
      }
    },
    onLanguageChange: () => {
      const current = language();
      const profileStatus = shadow.getElementById("profile-status");
      if (profileStatus) {
        profileStatus.textContent = "";
        profileStatus.classList.remove("visible");
      }
      host.lang = current;
      applyTranslations(shadow, current);
      updateSpeechVoiceOptions();
      updateLanguageOptions(languageSelect, getState(), current, t);
      refreshDynamicText();
      ctx.save();
    },
    onReset: () => {
      speech.stop();
      resetState();
      const profileStatus = shadow.getElementById("profile-status");
      if (profileStatus) {
        profileStatus.textContent = "";
        profileStatus.classList.remove("visible");
      }
      pomodoro.reset();
      magnifier.clear();
      readingTime.resetScope();
      host.lang = language();
      shadow
        .querySelectorAll<HTMLDetailsElement>("[data-profile-settings]")
        .forEach((details) => {
          details.open = false;
        });
      tabs.switchTab("btn-reading");
      applyTranslations(shadow, language());
      syncUI();
      refreshDynamicText();
      ctx.save();
    },
    onPresetApplied: (scrollTarget) => {
      if (getState().profile === "adhs") {
        window.requestAnimationFrame(positionRulerOnVisibleText);
      }
      if (getState().simpleView) return;
      tabs.switchTab("btn-reading");
      if (!scrollTarget) return;
      window.requestAnimationFrame(() => {
        scrollTarget.scrollIntoView({
          block: "nearest",
          behavior: motion.shouldReduceMotion() ? "auto" : "smooth",
        });
      });
    },
    onProfileChange: (profileName, enabled) => {
      const status = shadow.getElementById("profile-status");
      if (!status) return;
      status.textContent = t(enabled ? "profileEnabled" : "profileDisabled", {
        profile: profileName,
      });
      status.classList.add("visible");
    },
    onSpeech: (action) => {
      if (action === "play") speech.start();
      if (action === "pause") speech.pause();
      if (action === "stop") speech.stop();
    },
    onTimer: (action) => {
      if (action === "start") pomodoro.start();
      if (action === "pause") pomodoro.pause();
      if (action === "reset") pomodoro.reset();
    },
    onTimerSettingChange: () => {
      pomodoro.resetAfterSettingsChange();
      pomodoro.updateDisplay();
    },
    onTimerSoundChange: () => pomodoro.prepareTone(),
    onDismissNotice: () => pomodoro.hideNotice(),
  });

  let panelOpen = false;

  function openPanel(): void {
    syncWidgetPosition(
      host,
      wrapper,
      panel,
      getState().widgetPosition,
      getState().widgetPositionX,
      getState().widgetPositionY,
      CONFIG.offsetX,
      CONFIG.offsetY,
    );
    panelOpen = true;
    panel.classList.remove("hidden");
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("data-i18n-label", "closeSettings");
    trigger.setAttribute("aria-label", t("closeSettings"));
    panel.focus();
  }

  function closePanel(): void {
    panelOpen = false;
    panel.classList.add("hidden");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("data-i18n-label", "openSettings");
    trigger.setAttribute("aria-label", t("openSettings"));
    trigger.focus();
  }

  let dragPointerId: number | null = null;
  let dragStart: { x: number; y: number; left: number; top: number } | null =
    null;
  let dragged = false;
  let suppressTriggerClick = false;

  trigger.addEventListener("pointerdown", (event) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    const bounds = wrapper.getBoundingClientRect();
    dragPointerId = event.pointerId;
    dragStart = {
      x: event.clientX,
      y: event.clientY,
      left: bounds.left,
      top: bounds.top,
    };
    dragged = false;
  });

  document.addEventListener("pointermove", (event) => {
    if (event.pointerId !== dragPointerId || !dragStart) return;
    const deltaX = event.clientX - dragStart.x;
    const deltaY = event.clientY - dragStart.y;
    if (!dragged && Math.hypot(deltaX, deltaY) < 6) return;

    dragged = true;
    trigger.classList.add("dragging");
    const bounds = wrapper.getBoundingClientRect();
    const maxLeft = Math.max(0, window.innerWidth - bounds.width);
    const maxTop = Math.max(0, window.innerHeight - bounds.height);
    const left = Math.min(maxLeft, Math.max(0, dragStart.left + deltaX));
    const top = Math.min(maxTop, Math.max(0, dragStart.top + deltaY));
    syncWidgetPosition(
      host,
      wrapper,
      panel,
      getState().widgetPosition,
      maxLeft ? left / maxLeft : 0,
      maxTop ? top / maxTop : 0,
      CONFIG.offsetX,
      CONFIG.offsetY,
    );
  });

  function finishWidgetDrag(event: PointerEvent): void {
    if (event.pointerId !== dragPointerId) return;
    dragPointerId = null;
    trigger.classList.remove("dragging");

    if (dragged) {
      const bounds = wrapper.getBoundingClientRect();
      const maxLeft = Math.max(0, window.innerWidth - bounds.width);
      const maxTop = Math.max(0, window.innerHeight - bounds.height);
      setSetting(
        "widgetPositionX",
        maxLeft ? Math.min(1, Math.max(0, bounds.left / maxLeft)) : 0,
      );
      setSetting(
        "widgetPositionY",
        maxTop ? Math.min(1, Math.max(0, bounds.top / maxTop)) : 0,
      );
      ctx.save();
      suppressTriggerClick = event.type === "pointerup";
      if (suppressTriggerClick) {
        window.setTimeout(() => {
          suppressTriggerClick = false;
        }, 0);
      }
    }

    dragStart = null;
    dragged = false;
  }

  document.addEventListener("pointerup", finishWidgetDrag);
  document.addEventListener("pointercancel", finishWidgetDrag);

  trigger.addEventListener("click", () => {
    if (suppressTriggerClick) {
      suppressTriggerClick = false;
      return;
    }
    if (panelOpen) closePanel();
    else openPanel();
  });
  get<HTMLButtonElement>(shadow, "#a11y-close").addEventListener(
    "click",
    closePanel,
  );
  document.addEventListener("click", (event) => {
    if (
      panelOpen &&
      getState().closeOnOutsideClick &&
      !event.composedPath().includes(wrapper)
    )
      closePanel();
  });
  shadow.addEventListener("keydown", (event: Event) => {
    if (event instanceof KeyboardEvent && event.key === "Escape" && panelOpen)
      closePanel();
  });
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !panelOpen) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    // The dialog itself receives focus when opened. Shift+Tab from that
    // starting point must wrap to the last control instead of escaping to
    // the embedding page.
    if (
      event.shiftKey &&
      (shadow.activeElement === first || shadow.activeElement === panel)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && shadow.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  let pointerFrame = 0;
  let lastPointer: { x: number; y: number } | null = null;
  let pendingPointer: {
    x: number;
    y: number;
    target: EventTarget | null;
  } | null = null;

  function handlePointerPosition(event: PointerEvent): void {
    lastPointer = { x: event.clientX, y: event.clientY };
    pendingPointer = {
      x: event.clientX,
      y: event.clientY,
      target: event.target,
    };
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      pointerFrame = 0;
      const pointer = pendingPointer;
      pendingPointer = null;
      if (!pointer) return;
      if (getState().readingRuler || getState().focusMode) {
        ruler.position(pointer.x, pointer.y);
      }
      if (getState().highlightParagraph) {
        dynamic.updateParagraphHighlight(pointer.target);
      }
      readingTime.updateScope(pointer.target);
      if (getState().readingMagnifier) magnifier.update(pointer.x, pointer.y);
    });
  }

  document.addEventListener("pointermove", handlePointerPosition, {
    passive: true,
  });
  document.addEventListener("pointerdown", handlePointerPosition, {
    passive: true,
  });
  document.addEventListener("focusin", (event) => {
    if (!(event.target instanceof Element)) return;
    const bounds = event.target.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    if (getState().readingRuler || getState().focusMode) ruler.position(x, y);
    if (getState().highlightParagraph)
      dynamic.updateParagraphHighlight(event.target);
    readingTime.updateScope(event.target);
    if (getState().readingMagnifier) magnifier.update(x, y);
  });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const paragraph = event.target.closest("p.a11y-collapsible");
    if (
      !paragraph ||
      event.target.closest("a, button, input, select, textarea")
    )
      return;
    collapsible.toggle(paragraph);
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      event.key.toLowerCase() === "a"
    ) {
      event.preventDefault();
      if (panelOpen) closePanel();
      else openPanel();
      return;
    }
    if (
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      event.key.toLowerCase() === "r"
    ) {
      event.preventDefault();
      setSetting("readingRuler", !getState().readingRuler);
      applyChange();
      return;
    }
    if (
      !(event.target instanceof Element) ||
      !event.target.matches("p.a11y-collapsible")
    )
      return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    collapsible.toggle(event.target);
  });
  document.addEventListener("keydown", ruler.step);
  window.addEventListener(
    "scroll",
    () => {
      progress.update();
      ruler.update();
      if (lastPointer && getState().readingMagnifier) {
        magnifier.update(lastPointer.x, lastPointer.y);
      } else {
        magnifier.sync();
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    progress.update();
    ruler.update();
    if (lastPointer && getState().readingMagnifier) {
      magnifier.update(lastPointer.x, lastPointer.y);
    } else {
      magnifier.sync();
    }
  });

  onMotionPreferenceChange(() => {
    motion.applyGlobal();
    dynamic.update();
  });

  syncUI();
}
