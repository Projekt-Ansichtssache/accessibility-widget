import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "click-guard.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createClickGuard } = await import(moduleUrl);

class MockElement {
  constructor() {
    this.id = "";
    this.clickable = true;
  }

  matches(selector) {
    if (selector === "#a11y-widget-root") return this.id === "a11y-widget-root";
    return selector === ":disabled, [aria-disabled='true']"
      ? false
      : this.clickable;
  }

  closest(selector) {
    return selector.includes("button") && this.clickable ? this : null;
  }
}

test("click guard suppresses rapid repeated pointer clicks on the same target", () => {
  const originalElement = globalThis.Element;
  const originalNow = Date.now;
  globalThis.Element = MockElement;
  let now = 1000;
  Date.now = () => now;
  const listeners = new Map();
  const doc = {
    addEventListener: (type, listener, capture) =>
      listeners.set(type, { listener, capture }),
    removeEventListener: (type) => listeners.delete(type),
  };
  const state = { doubleClickProtection: true };

  try {
    const guard = createClickGuard(() => state, doc);
    guard.setEnabled(true);
    assert.equal(listeners.get("click").capture, true);
    const target = new MockElement();
    const makeEvent = (detail = 1) => ({
      detail,
      button: 0,
      composedPath: () => [target],
      prevented: false,
      stopped: false,
      preventDefault() {
        this.prevented = true;
      },
      stopImmediatePropagation() {
        this.stopped = true;
      },
    });

    listeners.get("click").listener(makeEvent());
    const duplicate = makeEvent(2);
    listeners.get("click").listener(duplicate);
    assert.equal(duplicate.prevented, true);
    assert.equal(duplicate.stopped, true);

    now += 501;
    const laterClick = makeEvent();
    listeners.get("click").listener(laterClick);
    assert.equal(laterClick.prevented, false);

    state.doubleClickProtection = false;
    const disabled = makeEvent();
    listeners.get("click").listener(disabled);
    assert.equal(disabled.prevented, false);

    guard.setEnabled(false);
    assert.equal(listeners.has("click"), false);
  } finally {
    globalThis.Element = originalElement;
    Date.now = originalNow;
  }
});
