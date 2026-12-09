import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "dwell-click.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createDwellClick } = await import(moduleUrl);

class MockElement {
  constructor(id = "") {
    this.id = id;
    this.isConnected = true;
    this.clickCount = 0;
  }

  matches(selector) {
    if (selector === "#a11y-widget-root") return this.id === "a11y-widget-root";
    return selector === ":disabled, [aria-disabled='true']" ? false : true;
  }

  closest(selector) {
    return selector.includes("button") ? this : null;
  }

  click() {
    this.clickCount++;
  }
}

test("dwell click activates an eligible control once after the configured delay", () => {
  const originalElement = globalThis.Element;
  globalThis.Element = MockElement;
  const listeners = new Map();
  const doc = {
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: (type) => listeners.delete(type),
  };
  const timers = new Map();
  let nextTimer = 1;
  const schedule = (callback, delay) => {
    const id = nextTimer++;
    timers.set(id, { callback, delay });
    return id;
  };
  const cancel = (id) => timers.delete(id);
  const state = { dwellClick: true, dwellTime: 900 };
  const button = new MockElement();
  const child = new MockElement();
  child.closest = () => button;
  const event = (target, x = 20) => ({
    pointerType: "mouse",
    buttons: 0,
    clientX: x,
    clientY: 10,
    composedPath: () => [target, button],
  });

  try {
    const dwell = createDwellClick(() => state, doc, schedule, cancel);
    dwell.setEnabled(true);
    listeners.get("pointermove")(event(child));
    const [timerId, timer] = [...timers.entries()][0];
    assert.equal(timer.delay, 900);
    timers.delete(timerId);
    timer.callback();
    assert.equal(button.clickCount, 1);

    listeners.get("pointermove")(event(child));
    assert.equal(timers.size, 0);

    listeners.get("pointermove")(event(new MockElement()));
    assert.equal(timers.size, 1);
    dwell.setEnabled(false);
    assert.equal(timers.size, 0);
    assert.equal(listeners.size, 0);
    assert.equal(timers.has(timerId), false);
  } finally {
    globalThis.Element = originalElement;
  }
});

test("dwell click cancels when a manual pointer press occurs before timeout", () => {
  const originalElement = globalThis.Element;
  globalThis.Element = MockElement;
  const listeners = new Map();
  const doc = {
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: (type) => listeners.delete(type),
  };
  const timers = new Map();
  const schedule = (callback, delay) => {
    timers.set(1, { callback, delay });
    return 1;
  };
  const cancel = (id) => timers.delete(id);
  const button = new MockElement();
  const state = { dwellClick: true, dwellTime: 500 };
  const pointer = {
    pointerType: "pen",
    buttons: 0,
    clientX: 0,
    clientY: 0,
    composedPath: () => [button],
  };

  try {
    const dwell = createDwellClick(() => state, doc, schedule, cancel);
    dwell.setEnabled(true);
    listeners.get("pointermove")(pointer);
    const pending = timers.get(1);
    listeners.get("pointerdown")(pointer);
    pending.callback();
    assert.equal(button.clickCount, 0);
    assert.equal(timers.size, 0);
  } finally {
    globalThis.Element = originalElement;
  }
});
