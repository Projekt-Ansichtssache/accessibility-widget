import type { TranslationKey, Translator, WidgetState } from "../types";

type TimerPhase = "focus" | "break";
type NoticeKey = Extract<TranslationKey, "focusFinished" | "breakFinished">;

interface TimerElements {
  controls: HTMLElement;
  status: HTMLElement;
  notice: HTMLElement;
  noticeText: HTMLElement;
}

function formatTimer(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = Math.max(0, seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

/** Focus/break timer with optional gentle tone and calm notices. */
export function createPomodoro(
  elements: TimerElements,
  getState: () => WidgetState,
  t: Translator,
) {
  let interval: number | null = null;
  let deadline = 0;
  let remaining = getState().pomodoroMinutes * 60;
  let phase: TimerPhase = "focus";
  let noticeKey: NoticeKey | null = null;

  function updateDisplay(): void {
    elements.status.textContent = `${formatTimer(remaining)} ${t(phase)}`;
  }

  function playTone(): void {
    if (!getState().timerSound) return;
    const audioWindow = window as Window & {
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioContextClass = window.AudioContext || audioWindow.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.04, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.35);
    oscillator.onended = () => void context.close();
  }

  function showNotice(key: NoticeKey): void {
    noticeKey = key;
    elements.noticeText.textContent = t(key);
    elements.notice.hidden = false;
    elements.notice.classList.toggle("assertive", !getState().calmNotifications);
    elements.notice.setAttribute(
      "aria-live",
      getState().calmNotifications ? "polite" : "assertive",
    );
    playTone();
  }

  function start(): void {
    if (!getState().pomodoroEnabled || interval) return;
    if (remaining <= 0) {
      remaining = (phase === "focus" ? getState().pomodoroMinutes : getState().breakMinutes) * 60;
    }
    deadline = Date.now() + remaining * 1000;
    interval = window.setInterval(() => {
      remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      updateDisplay();
      if (remaining === 0) {
        const currentInterval = interval;
        if (currentInterval !== null) window.clearInterval(currentInterval);
        interval = null;
        showNotice(phase === "focus" ? "focusFinished" : "breakFinished");
        phase = phase === "focus" ? "break" : "focus";
        remaining = (phase === "focus" ? getState().pomodoroMinutes : getState().breakMinutes) * 60;
        updateDisplay();
      }
    }, 1000);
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
    remaining = getState().pomodoroMinutes * 60;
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
    hideNotice: () => {
      noticeKey = null;
      elements.notice.hidden = true;
    },
    refreshText: () => {
      updateDisplay();
      if (!elements.notice.hidden && noticeKey) elements.noticeText.textContent = t(noticeKey);
    },
    resetAfterSettingsChange: () => {
      if (!interval && phase === "focus") {
        remaining = getState().pomodoroMinutes * 60;
        updateDisplay();
      }
    },
  };
}
