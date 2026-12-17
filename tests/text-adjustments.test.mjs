import assert from "node:assert/strict";
import { build } from "esbuild";
import test from "node:test";

const bundled = await build({
  entryPoints: ["src/features/text-adjustments.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createGlobalStyles } = await import(moduleUrl);

class MockHTMLElement {
  constructor() {
    this.styleValues = new Map();
    this.style = {
      setProperty: (property, value, priority = "") => {
        this.styleValues.set(property, { value, priority });
      },
      getPropertyValue: (property) =>
        this.styleValues.get(property)?.value ?? "",
      getPropertyPriority: (property) =>
        this.styleValues.get(property)?.priority ?? "",
      removeProperty: (property) => this.styleValues.delete(property),
    };
    this.classList = {
      add() {},
      remove() {},
      toggle() {},
    };
  }

  closest() {
    return null;
  }
}

test("letter spacing has a perceptible effect and restores the original style", () => {
  const element = new MockHTMLElement();
  const textNode = { nodeValue: "Readable text", parentElement: element };
  let visited = false;
  const originalGlobals = new Map(
    ["document", "HTMLElement", "NodeFilter", "getComputedStyle"].map((key) => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ]),
  );
  const classList = { add() {}, remove() {}, toggle() {} };
  const state = {
    contrast: "normal",
    textSize: 100,
    lineHeight: 100,
    letterSpacing: 110,
    wordSpacing: 100,
    readingFont: "system",
    profile: null,
    grayscale: false,
    colorTheme: "normal",
    reducedSaturation: false,
    textAlign: "standard",
  };

  globalThis.HTMLElement = MockHTMLElement;
  globalThis.NodeFilter = {
    SHOW_TEXT: 4,
    FILTER_REJECT: 2,
    FILTER_ACCEPT: 1,
  };
  globalThis.getComputedStyle = () => ({
    fontSize: "16px",
    lineHeight: "normal",
    letterSpacing: "normal",
  });
  globalThis.document = {
    body: {
      classList,
    },
    documentElement: { classList },
    head: { appendChild() {} },
    createElement: () => ({ textContent: "", id: "" }),
    createTreeWalker: () => ({
      currentNode: textNode,
      nextNode() {
        if (visited) return false;
        visited = true;
        return true;
      },
    }),
  };

  try {
    const styles = createGlobalStyles(
      () => state,
      (key) => key,
      { applyGlobal() {} },
    );
    styles.apply();
    assert.equal(element.style.getPropertyValue("letter-spacing"), "0.8px");

    state.letterSpacing = 100;
    styles.apply();
    assert.equal(element.style.getPropertyValue("letter-spacing"), "");
  } finally {
    for (const [key, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test("high contrast and enlarged typography apply together to flowing text", () => {
  const elements = ["P", "LI", "DD", "BLOCKQUOTE", "ARTICLE"].map(
    () => new MockHTMLElement(),
  );
  const textNodes = elements.map((parentElement) => ({
    nodeValue: "Readable text",
    parentElement,
  }));
  let nodeIndex = -1;
  const originalGlobals = new Map(
    [
      "document",
      "HTMLElement",
      "NodeFilter",
      "getComputedStyle",
      "window",
    ].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
  );
  const classes = new Set();
  const classList = {
    add: (...names) => names.forEach((name) => classes.add(name)),
    remove: (...names) => names.forEach((name) => classes.delete(name)),
    contains: (name) => classes.has(name),
    toggle: (name, enabled) =>
      enabled ? classes.add(name) : classes.delete(name),
  };
  const insertedStyles = [];
  const state = {
    contrast: "high",
    textSize: 150,
    lineHeight: 150,
    letterSpacing: 110,
    wordSpacing: 120,
    readingFont: "system",
    profile: null,
    grayscale: false,
    colorTheme: "normal",
    reducedSaturation: false,
    textAlign: "standard",
  };

  globalThis.HTMLElement = MockHTMLElement;
  globalThis.NodeFilter = {
    SHOW_TEXT: 4,
    FILTER_REJECT: 2,
    FILTER_ACCEPT: 1,
  };
  globalThis.getComputedStyle = () => ({
    fontSize: "16px",
    lineHeight: "24px",
    letterSpacing: "normal",
  });
  globalThis.window = undefined;
  globalThis.document = {
    body: { classList },
    documentElement: { classList },
    head: { appendChild: (element) => insertedStyles.push(element) },
    createElement: () => ({ textContent: "", id: "" }),
    querySelectorAll: () => [],
    createTreeWalker: () => ({
      currentNode: null,
      nextNode() {
        nodeIndex += 1;
        if (nodeIndex >= textNodes.length) return false;
        this.currentNode = textNodes[nodeIndex];
        return true;
      },
    }),
  };

  try {
    createGlobalStyles(
      () => state,
      (key) => key,
      { applyGlobal() {} },
    ).apply();

    for (const element of elements) {
      assert.equal(element.style.getPropertyValue("font-size"), "24px");
      assert.equal(element.style.getPropertyPriority("font-size"), "important");
      assert.equal(element.style.getPropertyValue("line-height"), "36px");
      assert.equal(
        element.style.getPropertyPriority("line-height"),
        "important",
      );
      assert.equal(element.style.getPropertyValue("letter-spacing"), "0.8px");
    }
    assert.match(insertedStyles[0].textContent, /html\.a11y-contrast-high/);
    assert.match(
      insertedStyles[0].textContent,
      /word-spacing: [\d.]+em !important;/,
    );
  } finally {
    for (const [key, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
