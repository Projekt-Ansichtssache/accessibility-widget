import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "pomodoro.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createPomodoro } = await import(moduleUrl);

function createTimerHarness() {
  const elements = {
    controls: { hidden: false },
    status: { textContent: "" },
    floatingStatus: { hidden: true, textContent: "" },
    floatingText: { textContent: "" },
    floatingPauseButton: { hidden: true },
    notice: { hidden: true, classList: { toggle() {} }, setAttribute() {} },
    noticeText: { textContent: "" },
  };
  const state = {
    pomodoroEnabled: true,
    pomodoroMinutes: 1,
    pomodoroSeconds: 0,
    breakMinutes: 5,
    breakSeconds: 0,
    timerSound: false,
    calmNotifications: true,
  };
  let tick = null;
  let now = 0;
  const audio = { contexts: 0, tones: 0 };
  const originalWindow = globalThis.window;
  const originalNow = Date.now;

  class MockAudioContext {
    state = "suspended";
    currentTime = 0;
    destination = {};

    constructor() {
      audio.contexts += 1;
    }

    createOscillator() {
      return {
        type: "",
        frequency: { value: 0 },
        connect() {},
        start() {
          audio.tones += 1;
        },
        stop() {},
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }

    resume() {
      this.state = "running";
      return Promise.resolve();
    }
  }

  globalThis.window = {
    AudioContext: MockAudioContext,
    setInterval(callback) {
      tick = callback;
      return 1;
    },
    clearInterval() {},
  };
  Date.now = () => now;

  const t = (key) =>
    ({
      focus: "Fokus",
      break: "Pause",
      focusFinished: "Fokus vorbei",
      timerDurationRequired: "Timerdauer fehlt",
    })[key] ?? key;
  const timer = createPomodoro(elements, () => state, t);

  return {
    elements,
    state,
    audio,
    timer,
    advanceTo(value) {
      now = value;
      tick?.();
    },
    restore() {
      globalThis.window = originalWindow;
      Date.now = originalNow;
    },
  };
}

test("timer shows the next phase immediately after completion", () => {
  const harness = createTimerHarness();
  try {
    harness.timer.sync();
    assert.equal(harness.elements.status.textContent, "01:00 Fokus");
    harness.timer.start();
    assert.equal(harness.elements.floatingStatus.hidden, false);
    assert.equal(harness.elements.floatingText.textContent, "01:00 Fokus");
    assert.equal(harness.elements.floatingPauseButton.hidden, false);

    harness.advanceTo(60_000);
    assert.equal(harness.elements.noticeText.textContent, "Fokus vorbei");
    assert.equal(harness.elements.notice.hidden, false);
    assert.equal(harness.elements.status.textContent, "05:00 Pause");
    assert.equal(harness.elements.floatingStatus.hidden, true);
    assert.equal(harness.elements.floatingPauseButton.hidden, true);
  } finally {
    harness.restore();
  }
});

test("timer supports a sub-minute focus duration and uses seconds for the break", () => {
  const harness = createTimerHarness();
  try {
    harness.state.pomodoroMinutes = 0;
    harness.state.pomodoroSeconds = 30;
    harness.state.breakSeconds = 45;
    harness.timer.resetAfterSettingsChange();
    harness.timer.sync();
    assert.equal(harness.elements.status.textContent, "00:30 Fokus");

    harness.timer.start();
    harness.advanceTo(30_000);
    assert.equal(harness.elements.status.textContent, "05:45 Pause");
  } finally {
    harness.restore();
  }
});

test("timer does not start with a zero duration", () => {
  const harness = createTimerHarness();
  try {
    harness.state.pomodoroMinutes = 0;
    harness.state.pomodoroSeconds = 0;
    harness.timer.resetAfterSettingsChange();
    harness.timer.start();

    assert.equal(harness.elements.noticeText.textContent, "Timerdauer fehlt");
    assert.equal(harness.elements.notice.hidden, false);
    assert.equal(harness.elements.floatingStatus.hidden, true);
  } finally {
    harness.restore();
  }
});

test("timer sound plays when enabled and audio is prepared at start", () => {
  const harness = createTimerHarness();
  try {
    harness.state.timerSound = true;
    harness.timer.start();

    assert.equal(harness.audio.contexts, 1);
    harness.advanceTo(60_000);
    assert.equal(harness.audio.tones, 1);
  } finally {
    harness.restore();
  }
});

test("floating timer stays visible while paused and hides after reset", () => {
  const harness = createTimerHarness();
  try {
    harness.timer.sync();
    harness.timer.start();
    harness.advanceTo(15_000);
    harness.timer.pause();

    assert.equal(harness.elements.floatingStatus.hidden, false);
    assert.equal(harness.elements.floatingText.textContent, "00:45 Fokus");
    assert.equal(harness.elements.floatingPauseButton.hidden, true);

    harness.timer.reset();
    assert.equal(harness.elements.floatingStatus.hidden, true);
  } finally {
    harness.restore();
  }
});
