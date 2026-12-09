import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "reading-ruler.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createReadingRuler } = await import(moduleUrl);

test("reading ruler matches the full image height and centers over it", () => {
  const image = {
    closest(selector) {
      return selector === "img" ? this : null;
    },
    getBoundingClientRect() {
      return { top: 100, height: 300 };
    },
  };
  const ruler = {
    style: {},
    classList: { toggle() {}, remove() {} },
  };
  const state = {
    readingRuler: true,
    focusMode: false,
    rulerHeight: 200,
    rulerMovement: "pointer",
  };
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  globalThis.document = {
    elementFromPoint() {
      return image;
    },
  };
  globalThis.window = { innerHeight: 600 };

  try {
    const readingRuler = createReadingRuler(
      ruler,
      { clear() {}, update() {} },
      () => state,
    );
    readingRuler.position(40, 420);

    assert.equal(ruler.style.height, "300px");
    assert.equal(ruler.style.top, "100px");
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
  }
});

test("reading ruler arrow keys move the band without re-snapping to page content", () => {
  const ruler = {
    style: {},
    classList: {
      visible: false,
      toggle(_name, enabled) {
        this.visible = enabled;
      },
      remove() {
        this.visible = false;
      },
    },
  };
  const state = {
    readingRuler: true,
    focusMode: false,
    rulerHeight: 100,
    rulerMovement: "snap",
  };
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalElement = globalThis.Element;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  globalThis.document = {
    elementFromPoint() {
      return {
        closest: () => null,
        getBoundingClientRect: () => ({ top: 100, height: 40 }),
      };
    },
  };
  globalThis.window = { innerHeight: 600 };
  globalThis.Element = class {
    closest() {
      return null;
    }
  };
  globalThis.getComputedStyle = () => ({
    lineHeight: "40px",
    fontSize: "16px",
  });

  try {
    const readingRuler = createReadingRuler(
      ruler,
      { clear() {}, update() {} },
      () => state,
    );
    readingRuler.position(40, 200);
    const down = {
      key: "ArrowDown",
      preventDefault() {},
      target: {},
    };
    readingRuler.step(down);
    assert.equal(ruler.style.top, "220px");

    readingRuler.step({
      key: "ArrowUp",
      preventDefault() {},
      target: {},
    });
    assert.equal(ruler.style.top, "180px");
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.Element = originalElement;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});
