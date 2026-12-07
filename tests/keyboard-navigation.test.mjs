import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "keyboard-navigation.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createKeyboardNavigation } = await import(moduleUrl);

class MockElement {
  constructor(tagName = "div", attributes = {}) {
    this.nodeType = 1;
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map(Object.entries(attributes));
    this.children = [];
    this.parentElement = null;
    this.listeners = new Map();
    this.clickCount = 0;
  }

  matches(selector) {
    if (
      selector ===
      'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"])'
    ) {
      return (
        (this.tagName === "A" && this.hasAttribute("href")) ||
        ["BUTTON", "INPUT", "SELECT", "TEXTAREA", "SUMMARY"].includes(
          this.tagName,
        ) ||
        (["AUDIO", "VIDEO"].includes(this.tagName) &&
          this.hasAttribute("controls")) ||
        (this.hasAttribute("contenteditable") &&
          this.getAttribute("contenteditable") !== "false")
      );
    }
    return (
      this.hasAttribute("onclick") ||
      ["button", "link"].includes(this.getAttribute("role"))
    );
  }

  querySelectorAll(selector) {
    const matches = [];
    const visit = (element) => {
      element.children.forEach((child) => {
        if (child.matches(selector)) matches.push(child);
        visit(child);
      });
    };
    visit(this);
    return matches;
  }

  closest(selector) {
    if (selector !== "#a11y-widget-root") return null;
    let element = this;
    while (element) {
      if (element.id === "a11y-widget-root") return element;
      element = element.parentElement;
    }
    return null;
  }

  contains(element) {
    return this.children.some(
      (child) => child === element || child.contains(element),
    );
  }

  appendChild(element) {
    element.parentElement = this;
    this.children.push(element);
    return element;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.listeners.get(type)?.delete(listener);
  }

  dispatch(type, key, repeat = false) {
    let prevented = false;
    const event = {
      target: this,
      key,
      repeat,
      preventDefault: () => {
        prevented = true;
      },
    };
    this.listeners.get(type)?.forEach((listener) => listener(event));
    return prevented;
  }

  click() {
    this.clickCount += 1;
  }
}

function withKeyboardGlobals(body, run) {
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

  const originals = new Map();
  const globals = {
    document: { body },
    HTMLElement: MockElement,
    MutationObserver: MockMutationObserver,
  };
  Object.entries(globals).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value,
    });
  });

  try {
    run(observers);
  } finally {
    originals.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
}

test("custom onclick controls get keyboard activation and are restored", () => {
  const body = new MockElement("body");
  const customButton = new MockElement("div", { onclick: "" });
  const nativeButton = new MockElement("button", { onclick: "" });
  const alreadyFocusable = new MockElement("div", {
    role: "button",
    tabindex: "0",
  });
  body.appendChild(customButton);
  body.appendChild(nativeButton);
  body.appendChild(alreadyFocusable);

  withKeyboardGlobals(body, () => {
    const keyboardNavigation = createKeyboardNavigation();
    keyboardNavigation.setEnabled(true);

    assert.equal(customButton.getAttribute("role"), "button");
    assert.equal(customButton.getAttribute("tabindex"), "0");
    assert.equal(nativeButton.hasAttribute("tabindex"), false);
    assert.equal(alreadyFocusable.dispatch("keydown", "Enter"), false);

    assert.equal(customButton.dispatch("keydown", "Enter"), true);
    assert.equal(customButton.clickCount, 1);
    assert.equal(customButton.dispatch("keydown", " "), true);
    assert.equal(customButton.clickCount, 1);
    assert.equal(customButton.dispatch("keyup", " "), true);
    assert.equal(customButton.clickCount, 2);

    keyboardNavigation.setEnabled(false);
    assert.equal(customButton.hasAttribute("role"), false);
    assert.equal(customButton.hasAttribute("tabindex"), false);
    assert.equal(customButton.dispatch("keydown", "Enter"), false);
    assert.equal(customButton.clickCount, 2);
  });
});

test("dynamically added and newly marked controls are handled", () => {
  const body = new MockElement("body");

  withKeyboardGlobals(body, (observers) => {
    const keyboardNavigation = createKeyboardNavigation();
    keyboardNavigation.setEnabled(true);
    const observer = observers[0];
    const added = new MockElement("div", { onclick: "" });
    body.appendChild(added);
    observer.callback([
      { type: "childList", addedNodes: [added], removedNodes: [] },
    ]);
    assert.equal(added.getAttribute("tabindex"), "0");

    const laterMarked = new MockElement();
    body.appendChild(laterMarked);
    observer.callback([
      { type: "childList", addedNodes: [laterMarked], removedNodes: [] },
    ]);
    laterMarked.setAttribute("role", "button");
    observer.callback([
      {
        type: "attributes",
        target: laterMarked,
        addedNodes: [],
        removedNodes: [],
      },
    ]);
    assert.equal(laterMarked.getAttribute("tabindex"), "0");

    keyboardNavigation.setEnabled(false);
    assert.equal(observer.disconnected, true);
    assert.equal(added.hasAttribute("tabindex"), false);
    assert.equal(laterMarked.hasAttribute("tabindex"), false);
  });
});
