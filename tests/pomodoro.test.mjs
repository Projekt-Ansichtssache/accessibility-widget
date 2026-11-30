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
    notice: { hidden: true, classList: { toggle() {} }, setAttribute() {} },
    noticeText: { textContent: "" },
  };
  const state = {
    pomodoroEnabled: true,
    pomodoroMinutes: 1,
    breakMinutes: 5,
    timerSound: false,
    calmNotifications: true,
  };
  let tick = null;
  let now = 0;
  const originalWindow = globalThis.window;
  const originalNow = Date.now;

  globalThis.window = {
    setInterval(callback) {
      tick = callback;
      return 1;
    },
    clearInterval() {},
  };
  Date.now = () => now;

  const t = (key) => ({ focus: "Fokus", break: "Pause", focusFinished: "Fokus vorbei" })[key] ?? key;
  const timer = createPomodoro(elements, () => state, t);

  return {
    elements,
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

    harness.advanceTo(60_000);
    assert.equal(harness.elements.noticeText.textContent, "Fokus vorbei");
    assert.equal(harness.elements.notice.hidden, false);
    assert.equal(harness.elements.status.textContent, "05:00 Pause");
  } finally {
    harness.restore();
  }
});
