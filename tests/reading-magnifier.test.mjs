import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "reading-magnifier.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createReadingMagnifier } = await import(moduleUrl);

test("magnifier copies text styles without scanning every computed CSS property", () => {
  const readProperties = [];
  const style = {
    setProperty(property, value) {
      this[property] = value;
    },
  };
  const clone = {
    style,
    children: [],
    textContent: "Original text",
    setAttribute() {},
  };
  const source = {
    children: [],
    textContent: "Original text",
    cloneNode() {
      return {
        ...clone,
        textContent: this.textContent,
        style: { ...style, setProperty: style.setProperty },
      };
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 100, height: 24 };
    },
  };
  const target = {
    closest(selector) {
      return selector.startsWith("#a11y-widget-root") ? null : source;
    },
  };
  const container = {
    classList: { add() {}, remove() {}, toggle() {} },
    style: {},
    getBoundingClientRect() {
      return { width: 300, height: 160 };
    },
    setAttribute() {},
  };
  const viewport = { clientWidth: 300, clientHeight: 140 };
  const content = {
    children: [],
    replaceChildren(...children) {
      this.children = children;
    },
  };
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const computedProperties = [
    "font-size",
    "color",
    "filter",
    ...Array.from({ length: 200 }, (_, index) => `host-property-${index}`),
  ];
  const computedStyle = {
    length: computedProperties.length,
    getPropertyValue(property) {
      readProperties.push(property);
      return `computed-${property}`;
    },
  };
  computedProperties.forEach((property, index) => {
    computedStyle[index] = property;
  });

  globalThis.document = {
    elementFromPoint() {
      return target;
    },
  };
  globalThis.window = { innerWidth: 1024, innerHeight: 768 };
  globalThis.getComputedStyle = () => computedStyle;

  try {
    const magnifier = createReadingMagnifier(
      container,
      viewport,
      content,
      () => ({
        readingMagnifier: true,
      }),
    );
    magnifier.update(20, 10);

    assert.ok(readProperties.includes("font-size"));
    assert.ok(readProperties.includes("color"));
    assert.ok(readProperties.length < 30);
    assert.ok(!readProperties.includes("filter"));
    assert.equal(content.children.length, 1);
    assert.equal(container.style.left, "40px");
    assert.equal(container.style.top, "30px");

    source.textContent = "Updated text";
    magnifier.update(990, 760);
    assert.equal(content.children.length, 1);
    assert.equal(content.children[0].textContent, "Updated text");
    assert.equal(container.style.left, "670px");
    assert.equal(container.style.top, "580px");
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});
