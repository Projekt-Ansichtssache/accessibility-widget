import type { TranslationKey, Translator, WidgetState } from "../types";

type TimerPhase = "focus" | "break";
type NoticeKey = Extract<
  TranslationKey,
  "focusFinished" | "breakFinished" | "timerDurationRequired"
>;

interface TimerElements {
  controls: HTMLElement;
  status: HTMLElement;
  floatingStatus: HTMLElement;
  floatingText: HTMLElement;
  floatingPauseButton: HTMLButtonElement;
  notice: HTMLElement;
  noticeText: HTMLElement;
}

function formatTimer(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainder = Math.max(0, seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function configuredDuration(phase: TimerPhase, state: WidgetState): number {
  return phase === "focus"
    ? state.pomodoroMinutes * 60 + state.pomodoroSeconds
    : state.breakMinutes * 60 + state.breakSeconds;
}

/** Focus/break timer with optional gentle tone and calm notices. */
export function createPomodoro(
  elements: TimerElements,
  getState: () => WidgetState,
  t: Translator,
) {
  let interval: number | null = null;
  let audioContext: AudioContext | null = null;
  let deadline = 0;
  let remaining = configuredDuration("focus", getState());
  let started = false;
  let phase: TimerPhase = "focus";
  let noticeKey: NoticeKey | null = null;

  function updateDisplay(): void {
    const text = `${formatTimer(remaining)} ${t(phase)}`;
    elements.status.textContent = text;
    elements.floatingText.textContent = text;
    elements.floatingStatus.hidden = !getState().pomodoroEnabled || !started;
    elements.floatingPauseButton.hidden = interval === null;
  }

  function prepareTone(): boolean {
    if (!getState().timerSound) return false;
    const audioWindow = window as Window & {
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioContextClass =
      window.AudioContext || audioWindow.webkitAudioContext;
    if (!AudioContextClass) {
      console.warn(
        "[accessibility-widget] Timer sound is unavailable: Web Audio is not supported.",
      );
      return false;
    }

    try {
      if (!audioContext || audioContext.state === "closed") {
        audioContext = new AudioContextClass();
      }
      if (audioContext.state === "suspended") {
        void audioContext.resume().catch((error: unknown) => {
          console.warn(
            "[accessibility-widget] Could not resume timer audio.",
            error,
          );
        });
      }
      return true;
    } catch (error) {
      console.warn(
        "[accessibility-widget] Could not prepare timer audio.",
        error,
      );
      return false;
    }
  }

  function playTone(): void {
    if (!getState().timerSound || !prepareTone() || !audioContext) return;

    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.12, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.35,
      );
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.35);
    } catch (error) {
      console.warn("[accessibility-widget] Could not play timer sound.", error);
    }
  }

  function showNotice(key: NoticeKey): void {
    noticeKey = key;
    elements.noticeText.textContent = t(key);
    elements.notice.hidden = false;
    elements.notice.classList.toggle(
      "assertive",
      !getState().calmNotifications,
    );
    elements.notice.setAttribute(
      "aria-live",
      getState().calmNotifications ? "polite" : "assertive",
    );
    if (key !== "timerDurationRequired") playTone();
  }

  function start(): void {
    if (!getState().pomodoroEnabled || interval) return;
    if (remaining <= 0) {
      remaining = configuredDuration(phase, getState());
    }
    if (remaining <= 0) {
      showNotice("timerDurationRequired");
      return;
    }
    prepareTone();
    started = true;
    deadline = Date.now() + remaining * 1000;
    interval = window.setInterval(() => {
      remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      updateDisplay();
      if (remaining === 0) {
        const currentInterval = interval;
        if (currentInterval !== null) window.clearInterval(currentInterval);
        interval = null;
        showNotice(phase === "focus" ? "focusFinished" : "breakFinished");
        started = false;
        phase = phase === "focus" ? "break" : "focus";
        remaining = configuredDuration(phase, getState());
        updateDisplay();
      }
    }, 1000);
    updateDisplay();
  }

  function pause(): void {
    if (!interval) return;
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    window.clearInterval(interval);
    interval = null;
    updateDisplay();
  }

  function reset(): void {
    if (interval) window.clearInterval(interval);
    interval = null;
    phase = "focus";
    remaining = configuredDuration("focus", getState());
    started = false;
    noticeKey = null;
    elements.notice.hidden = true;
    updateDisplay();
  }

  function sync(): void {
    elements.controls.hidden = !getState().pomodoroEnabled;
    if (!getState().pomodoroEnabled && interval) pause();
    updateDisplay();
  }

  return {
    start,
    pause,
    reset,
    sync,
    updateDisplay,
    prepareTone,
    hideNotice: () => {
      noticeKey = null;
      elements.notice.hidden = true;
    },
    refreshText: () => {
      updateDisplay();
      if (!elements.notice.hidden && noticeKey)
        elements.noticeText.textContent = t(noticeKey);
    },
    resetAfterSettingsChange: () => {
      if (!interval && phase === "focus") {
        remaining = configuredDuration("focus", getState());
        updateDisplay();
      }
    },
  };
}
