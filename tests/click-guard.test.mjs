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
    this.link = false;
    this.tagName = "DIV";
    this.linkAncestor = null;
    this.buttonControl = false;
    this.attributes = new Set();
  }

  matches(selector) {
    if (selector === "#a11y-widget-root") return this.id === "a11y-widget-root";
    if (selector === 'a[href], area[href], [role="link"]') return this.link;
    if (selector === "button, input, select, textarea, [role='button']")
      return this.buttonControl;
    return selector === ":disabled, [aria-disabled='true']"
      ? false
      : this.clickable;
  }

  setAttribute(name) {
    this.attributes.add(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  closest(selector) {
    if (selector === 'a[href], area[href], [role="link"]')
      return this.link ? this : this.linkAncestor;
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

    now += 1201;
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

test("links are selected on the first click and opened on the second", () => {
  const originalElement = globalThis.Element;
  const originalNow = Date.now;
  globalThis.Element = MockElement;
  let now = 1000;
  Date.now = () => now;
  const listeners = new Map();
  const timers = new Map();
  let nextTimerId = 1;
  const doc = {
    defaultView: {
      setTimeout: (callback, delay) => {
        assert.equal(delay, 1200);
        const id = nextTimerId++;
        timers.set(id, callback);
        return id;
      },
      clearTimeout: (id) => timers.delete(id),
    },
    addEventListener: (type, listener) =>
      listeners.set(type, listener),
    removeEventListener: (type) => listeners.delete(type),
  };
  const state = { doubleClickProtection: true };

  try {
    const guard = createClickGuard(() => state, doc);
    const target = new MockElement();
    target.link = true;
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

    guard.setEnabled(true);
    const click = listeners.get("click");
    const firstClick = makeEvent();
    click(firstClick);
    assert.equal(firstClick.prevented, true);
    assert.equal(firstClick.stopped, true);
    assert.equal(target.hasAttribute("data-a11y-double-click-armed"), true);

    const secondClick = makeEvent(2);
    click(secondClick);
    assert.equal(secondClick.prevented, false);
    assert.equal(secondClick.stopped, false);
    assert.equal(target.hasAttribute("data-a11y-double-click-armed"), false);
    assert.equal(timers.size, 0);

    const newFirstClick = makeEvent();
    click(newFirstClick);
    now += 1201;
    const tooLate = makeEvent(2);
    click(tooLate);
    assert.equal(tooLate.prevented, true);
    assert.equal(target.hasAttribute("data-a11y-double-click-armed"), true);

    guard.setEnabled(false);
    assert.equal(target.hasAttribute("data-a11y-double-click-armed"), false);
    assert.equal(timers.size, 0);
  } finally {
    globalThis.Element = originalElement;
    Date.now = originalNow;
  }
});

test("linked and clickable images use the double-click confirmation", () => {
  const originalElement = globalThis.Element;
  const originalNow = Date.now;
  globalThis.Element = MockElement;
  let now = 5000;
  Date.now = () => now;
  const listeners = new Map();
  const timers = new Map();
  let nextTimerId = 1;
  const doc = {
    defaultView: {
      setTimeout: (callback) => {
        const id = nextTimerId++;
        timers.set(id, callback);
        return id;
      },
      clearTimeout: (id) => timers.delete(id),
    },
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: (type) => listeners.delete(type),
  };
  const state = { doubleClickProtection: true };

  try {
    const guard = createClickGuard(() => state, doc);
    const click = listeners;
    guard.setEnabled(true);
    const anchor = new MockElement();
    anchor.link = true;
    const linkedImage = new MockElement();
    linkedImage.tagName = "IMG";
    linkedImage.clickable = false;
    linkedImage.linkAncestor = anchor;
    const standaloneImage = new MockElement();
    standaloneImage.tagName = "IMG";
    standaloneImage.clickable = false;
    const makeEvent = (target, path = [target]) => ({
      detail: 1,
      button: 0,
      composedPath: () => path,
      prevented: false,
      preventDefault() {
        this.prevented = true;
      },
      stopImmediatePropagation() {},
    });

    const linkedFirst = makeEvent(linkedImage, [linkedImage, anchor]);
    click.get("click")(linkedFirst);
    assert.equal(linkedFirst.prevented, true);
    assert.equal(anchor.hasAttribute("data-a11y-double-click-armed"), true);
    const linkedSecond = makeEvent(linkedImage, [linkedImage, anchor]);
    linkedSecond.detail = 2;
    click.get("click")(linkedSecond);
    assert.equal(linkedSecond.prevented, false);

    const imageFirst = makeEvent(standaloneImage);
    click.get("click")(imageFirst);
    assert.equal(imageFirst.prevented, true);
    assert.equal(
      standaloneImage.hasAttribute("data-a11y-double-click-armed"),
      true,
    );
    const imageSecond = makeEvent(standaloneImage);
    imageSecond.detail = 2;
    click.get("click")(imageSecond);
    assert.equal(imageSecond.prevented, false);
  } finally {
    globalThis.Element = originalElement;
    Date.now = originalNow;
  }
});
