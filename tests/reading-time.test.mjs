import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "reading-time.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createReadingTime } = await import(moduleUrl);

test("resetting the reading time scope returns to the main page and cancels pending work", () => {
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const originalElement = Object.getOwnPropertyDescriptor(
    globalThis,
    "Element",
  );
  const main = { textContent: Array(200).fill("main").join(" ") };
  let cancelledFrame = 0;

  class MockElement {
    closest() {
      return { textContent: Array(201).fill("section").join(" ") };
    }
  }

  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { querySelector: () => main, body: main },
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: (frame) => {
        cancelledFrame = frame;
      },
    },
  });
  Object.defineProperty(globalThis, "Element", {
    configurable: true,
    value: MockElement,
  });

  try {
    let readingTimeEnabled = true;
    const output = { textContent: "" };
    const readingTime = createReadingTime(
      { hidden: false },
      output,
      () => ({ readingTime: readingTimeEnabled }),
      (key, params) => `${params.minutes}`,
    );

    readingTime.updateScope(new MockElement());
    assert.equal(output.textContent, "2");
    readingTime.schedule();
    readingTimeEnabled = false;
    readingTime.resetScope();

    assert.equal(output.textContent, "1");
    assert.equal(cancelledFrame, 1);
  } finally {
    if (originalDocument)
      Object.defineProperty(globalThis, "document", originalDocument);
    else delete globalThis.document;
    if (originalWindow)
      Object.defineProperty(globalThis, "window", originalWindow);
    else delete globalThis.window;
    if (originalElement)
      Object.defineProperty(globalThis, "Element", originalElement);
    else delete globalThis.Element;
  }
});
