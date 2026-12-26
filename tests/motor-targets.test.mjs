import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "motor-targets.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createMotorTargets } = await import(moduleUrl);
const globalBundle = await build({
  entryPoints: [path.join(root, "src", "styles", "global.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const globalModuleUrl = `data:text/javascript;base64,${Buffer.from(globalBundle.outputFiles[0].contents).toString("base64")}`;
const { buildGlobalCSS } = await import(globalModuleUrl);

class MockElement {
  constructor(tagName = "DIV", options = {}) {
    this.nodeType = 1;
    this.tagName = tagName.toUpperCase();
    this.id = "";
    this.interactive = options.interactive ?? false;
    this.pointerTag =
      options.pointerTag ??
      ["DIV", "SPAN", "LI", "IMG", "SVG", "P", "TD", "FIGURE"].includes(
        this.tagName,
      );
    this.computedStyle = {
      cursor: options.cursor ?? "default",
      display: options.display ?? "block",
      visibility: options.visibility ?? "visible",
    };
    this.bounds = options.bounds ?? { width: 100, height: 24 };
    this.ownText = options.text ?? "";
    this.textFlow = options.textFlow ?? false;
    this.parentElement = null;
    this.children = [];
    this.attributes = new Map();
  }

  get textContent() {
    return (
      this.ownText + this.children.map((child) => child.textContent).join("")
    );
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  matches(selector) {
    if (selector === "#a11y-widget-root") {
      return this.id === "a11y-widget-root";
    }
    if (selector === "[data-a11y-target]") {
      return this.hasAttribute("data-a11y-target");
    }
    if (selector === "svg, img") {
      return this.tagName === "SVG" || this.tagName === "IMG";
    }
    if (selector.includes("contenteditable")) {
      return selector.includes("figure")
        ? this.interactive || this.pointerTag
        : this.interactive;
    }
    if (selector === "div, span, li, img, svg, p, td, figure") {
      return this.pointerTag;
    }
    if (selector.includes("h6") && selector.includes("blockquote")) {
      return (
        this.textFlow ||
        ["P", "LI", "TD", "TH", "DD", "BLOCKQUOTE", "FIGCAPTION"].includes(
          this.tagName,
        ) ||
        /^H[1-6]$/.test(this.tagName) ||
        this.tagName === "LABEL"
      );
    }
    return false;
  }

  closest(selector) {
    if (this.matches(selector)) return this;
    return this.parentElement?.closest(selector) ?? null;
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

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  getBoundingClientRect() {
    return this.bounds;
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }
}

function withMockDOM(run) {
  const frames = new Map();
  let nextFrame = 0;
  const window = {
    requestAnimationFrame(callback) {
      const id = ++nextFrame;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
  };
  const document = { body: new MockElement("BODY") };
  const globals = {
    Node: { ELEMENT_NODE: 1 },
    document,
    window,
    getComputedStyle: (element) => element.computedStyle,
  };
  const originals = new Map();
  Object.entries(globals).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value,
    });
  });

  try {
    run({ document, frames });
  } finally {
    originals.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
}

test("only marks page targets while the motor profile is active", () => {
  withMockDOM(({ document }) => {
    const button = document.body.appendChild(
      new MockElement("BUTTON", { interactive: true }),
    );
    const state = { profile: "vision" };
    const targets = createMotorTargets(() => state);

    targets.update();
    assert.equal(button.hasAttribute("data-a11y-target"), false);

    state.profile = "motor";
    targets.update();
    assert.equal(button.getAttribute("data-a11y-target"), "block");
  });
});

test("standalone larger-targets setting marks clickable custom page targets", () => {
  withMockDOM(({ document }) => {
    const customButton = document.body.appendChild(
      new MockElement("DIV", { interactive: true, text: "Open" }),
    );
    const targets = createMotorTargets(() => ({
      profile: null,
      largeTargets: true,
    }));

    targets.update();
    assert.equal(customButton.getAttribute("data-a11y-target"), "block");

    targets.restore();
    assert.equal(customButton.hasAttribute("data-a11y-target"), false);
  });
});

test("does not mark elements inside the widget root", () => {
  withMockDOM(({ document }) => {
    const widget = document.body.appendChild(new MockElement("DIV"));
    widget.id = "a11y-widget-root";
    const button = widget.appendChild(
      new MockElement("BUTTON", { interactive: true }),
    );
    const targets = createMotorTargets(() => ({ profile: "motor" }));

    targets.update();
    assert.equal(button.hasAttribute("data-a11y-target"), false);
  });
});

test("restore removes target markers and restores existing attribute values", () => {
  withMockDOM(({ document }) => {
    const button = document.body.appendChild(
      new MockElement("BUTTON", { interactive: true }),
    );
    button.setAttribute("data-a11y-target", "page-value");
    button.setAttribute("data-a11y-icon-target", "page-icon");
    const targets = createMotorTargets(() => ({ profile: "motor" }));

    targets.update();
    assert.equal(button.getAttribute("data-a11y-target"), "block");
    targets.restore();
    assert.equal(button.getAttribute("data-a11y-target"), "page-value");
    assert.equal(button.getAttribute("data-a11y-icon-target"), "page-icon");
  });
});

test("does not mark nested clickable elements twice", () => {
  withMockDOM(({ document }) => {
    const link = document.body.appendChild(
      new MockElement("A", {
        interactive: true,
        display: "inline",
      }),
    );
    const text = link.appendChild(
      new MockElement("SPAN", { cursor: "pointer", text: "Open" }),
    );
    const targets = createMotorTargets(() => ({ profile: "motor" }));

    targets.update();
    assert.equal(link.getAttribute("data-a11y-target"), "inline-box");
    assert.equal(text.hasAttribute("data-a11y-target"), false);
  });
});

test("marks semantic text links and controls without marking pointer-only text", () => {
  withMockDOM(({ document }) => {
    const paragraph = document.body.appendChild(new MockElement("P"));
    const link = paragraph.appendChild(
      new MockElement("A", {
        interactive: true,
        display: "inline",
        text: "More",
      }),
    );
    const scriptControl = document.body.appendChild(
      new MockElement("DIV", { cursor: "pointer" }),
    );
    const checkbox = document.body.appendChild(
      new MockElement("INPUT", { interactive: true }),
    );
    checkbox.setAttribute("type", "checkbox");
    const hiddenButton = document.body.appendChild(
      new MockElement("BUTTON", {
        interactive: true,
        visibility: "hidden",
      }),
    );
    const targets = createMotorTargets(() => ({ profile: "motor" }));

    targets.update();
    assert.equal(link.getAttribute("data-a11y-target"), "inline");
    assert.equal(scriptControl.hasAttribute("data-a11y-target"), false);
    assert.equal(checkbox.getAttribute("data-a11y-target"), "check");
    assert.equal(hiddenButton.hasAttribute("data-a11y-target"), false);
  });
});

test("motor target sizing is limited to controls and does not constrain text flow", () => {
  const css = buildGlobalCSS(
    { profile: "motor", textSize: 100, lineHeight: 100, letterSpacing: 100 },
    (key) => key,
  );
  const motorRules = css.slice(
    css.indexOf("/* Motor"),
    css.indexOf("/* Cognitive"),
  );

  assert.match(
    motorRules,
    /:is\(a\[href\].*button.*\)\[data-a11y-target="block"\]/,
  );
  assert.doesNotMatch(
    motorRules,
    /\[data-a11y-target="block"\]:not\(#a11y-widget-root\)\s*\{/,
  );
  assert.doesNotMatch(motorRules, /max-width\s*:/);
});

test("processes large candidate sets in animation-frame batches", () => {
  withMockDOM(({ document, frames }) => {
    const buttons = Array.from({ length: 501 }, () =>
      document.body.appendChild(
        new MockElement("BUTTON", { interactive: true }),
      ),
    );
    const targets = createMotorTargets(() => ({ profile: "motor" }));

    targets.update();
    assert.equal(buttons[0].hasAttribute("data-a11y-target"), false);
    while (frames.size > 0) {
      const [id, callback] = frames.entries().next().value;
      frames.delete(id);
      callback();
    }
    assert.equal(
      buttons.every(
        (button) => button.getAttribute("data-a11y-target") === "block",
      ),
      true,
    );
  });
});
