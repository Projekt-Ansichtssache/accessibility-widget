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
