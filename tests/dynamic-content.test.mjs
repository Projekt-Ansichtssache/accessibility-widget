import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "dynamic-content.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createDynamicContent } = await import(moduleUrl);

class MockElement {
  constructor(id = "") {
    this.nodeType = 1;
    this.id = id;
    this.parentElement = null;
    this.children = [];
    this.classes = new Set();
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  contains(node) {
    return this.children.some(
      (child) => child === node || child.contains(node),
    );
  }

  matches(selector) {
    if (selector === ".a11y-bionic-word")
      return this.classes.has("a11y-bionic-word");
    if (selector === "h1, h2, h3, h4, h5, h6")
      return /^h[1-6]$/i.test(this.tagName ?? "");
    return false;
  }

  closest(selector) {
    if (selector === "#a11y-widget-root") {
      if (this.id === "a11y-widget-root") return this;
      return this.parentElement?.closest(selector) ?? null;
    }
    if (selector === ".a11y-bionic-word") {
      if (this.matches(selector)) return this;
      return this.parentElement?.closest(selector) ?? null;
    }
    return null;
  }

  querySelectorAll() {
    return [];
  }

  querySelector() {
    return null;
  }
}

function withDynamicGlobals(run) {
  const body = new MockElement("body");
  const widget = body.appendChild(new MockElement("a11y-widget-root"));
  const frames = new Map();
  let frameId = 0;
  const observers = [];
  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observers.push(this);
    }

    observe(target, options) {
      this.target = target;
      this.options = options;
    }

    disconnect() {
      this.disconnected = true;
    }
  }

  const document = {
    body,
    getElementById: (id) => (id === "a11y-widget-root" ? widget : null),
  };
  const window = {
    requestAnimationFrame(callback) {
      const id = ++frameId;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
    setTimeout,
    clearTimeout,
    addEventListener() {},
    removeEventListener() {},
  };
  const globals = {
    document,
    window,
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
    Element: MockElement,
    MutationObserver: MockMutationObserver,
  };
  const originals = new Map();
  Object.entries(globals).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, value });
  });

  try {
    run({
      body,
      widget,
      frames,
      observers,
      flushFrame() {
        const next = frames.entries().next().value;
        if (!next) return false;
        const [id, callback] = next;
        frames.delete(id);
        callback(0);
        return true;
      },
    });
  } finally {
    originals.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
}

function createHarness() {
  const state = {
    profile: null,
    largeTargets: true,
    bionicReading: true,
    textSize: 125,
    lineHeight: 120,
    letterSpacing: 100,
    readingTime: true,
    collapseLongParagraphs: true,
    summaryMode: false,
  };
  const calls = {
    bionic: [],
    targets: [],
    textAdjustments: [],
    collapsible: [],
    motion: [],
    readingTime: 0,
    outline: 0,
  };
  const motion = {
    shouldReduceMotion: () => false,
    pauseWithin: (node) => calls.motion.push(["media", node]),
    pauseAnimationsWithin: (node) => calls.motion.push(["animations", node]),
    resume() {},
  };
  const dynamic = createDynamicContent({
    getState: () => state,
    motion,
    textAdjustments: {
      applyDynamic: (node) => calls.textAdjustments.push(node),
    },
    bionic: { apply: (node) => calls.bionic.push(node), restore() {} },
    collapsible: { update: (node) => calls.collapsible.push(node) },
    motorTargets: { update: (node) => calls.targets.push(node), restore() {} },
    outline: { update: () => calls.outline++ },
    readingTime: { schedule: () => calls.readingTime++ },
  });
  return { dynamic, state, calls };
}

test("new page elements receive active dynamic-content adjustments", () => {
  withDynamicGlobals(({ body, observers, flushFrame }) => {
    const { dynamic, calls } = createHarness();
    dynamic.update();
    const observer = observers[0];
    const added = body.appendChild(new MockElement());

    observer.callback([
      { target: body, addedNodes: [added], removedNodes: [] },
    ]);
    assert.equal(calls.bionic.includes(added), false);
    assert.equal(flushFrame(), true);

    assert.ok(calls.bionic.includes(added));
    assert.ok(calls.targets.includes(added));
    assert.ok(calls.textAdjustments.includes(added));
    assert.ok(calls.collapsible.includes(added));
    assert.equal(calls.readingTime, 1);
  });
});

test("mutations inside the widget are ignored", () => {
  withDynamicGlobals(({ widget, observers, frames }) => {
    const { dynamic, calls } = createHarness();
    dynamic.update();
    const observer = observers[0];
    const added = widget.appendChild(new MockElement());
    const before = {
      bionic: calls.bionic.length,
      targets: calls.targets.length,
      textAdjustments: calls.textAdjustments.length,
      collapsible: calls.collapsible.length,
      readingTime: calls.readingTime,
    };

    observer.callback([
      { target: widget, addedNodes: [added], removedNodes: [] },
    ]);

    assert.equal(frames.size, 0);
    assert.deepEqual(
      [
        calls.bionic.length,
        calls.targets.length,
        calls.textAdjustments.length,
        calls.collapsible.length,
        calls.readingTime,
      ],
      [
        before.bionic,
        before.targets,
        before.textAdjustments,
        before.collapsible,
        before.readingTime,
      ],
    );
  });
});

test("multiple mutation batches are coalesced into one animation-frame pass", () => {
  withDynamicGlobals(({ body, observers, frames, flushFrame }) => {
    const { dynamic, calls } = createHarness();
    dynamic.update();
    const observer = observers[0];
    const first = body.appendChild(new MockElement());
    const second = body.appendChild(new MockElement());

    observer.callback([
      { target: body, addedNodes: [first], removedNodes: [] },
    ]);
    observer.callback([
      { target: body, addedNodes: [second, first], removedNodes: [] },
    ]);
    assert.equal(frames.size, 1);
    assert.equal(flushFrame(), true);

    assert.equal(calls.bionic.filter((node) => node === first).length, 1);
    assert.equal(calls.bionic.filter((node) => node === second).length, 1);
    assert.equal(calls.readingTime, 1);
  });
});
