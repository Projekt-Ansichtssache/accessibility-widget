import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
async function bundle(entryPoint) {
  const result = await build({
    entryPoints: [path.join(root, "src", ...entryPoint.split("/"))],
    bundle: true,
    format: "esm",
    platform: "neutral",
    write: false,
    logLevel: "silent",
  });
  const url = `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].contents).toString("base64")}`;
  return import(url);
}
const [{ createFocusMode }, { widgetCSS }] = await Promise.all([
  bundle("features/focus-mode.ts"),
  bundle("styles/widget.ts"),
]);

function createOverlay() {
  const classes = new Set();
  const properties = new Map();
  return {
    classList: {
      add: (value) => classes.add(value),
      remove: (value) => classes.delete(value),
      contains: (value) => classes.has(value),
    },
    style: {
      setProperty: (key, value) => properties.set(key, value),
      removeProperty: (key) => properties.delete(key),
      getPropertyValue: (key) => properties.get(key) ?? "",
    },
    classes,
    properties,
  };
}

test("focus mask updates and clears its reading band", () => {
  const overlay = createOverlay();
  const focusMode = createFocusMode(overlay);

  focusMode.update(120, 32);
  assert.equal(overlay.classList.contains("visible"), true);
  assert.equal(overlay.style.getPropertyValue("--focus-mask-top"), "120px");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-bottom"), "152px");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-left"), "0px");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-width"), "");

  focusMode.update(80, 240, 100, 320);
  assert.equal(overlay.style.getPropertyValue("--focus-mask-left"), "100px");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-width"), "320px");

  focusMode.clear();
  assert.equal(overlay.classList.contains("visible"), false);
  assert.equal(overlay.style.getPropertyValue("--focus-mask-top"), "");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-bottom"), "");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-left"), "");
  assert.equal(overlay.style.getPropertyValue("--focus-mask-width"), "");
});

test("focus mask does not intercept header, navigation or consent controls", () => {
  const css = widgetCSS();
  assert.match(css, /\.focus-mask-overlay\s*\{[^}]*pointer-events:\s*none;/s);
  assert.match(
    css,
    /\.focus-mask-overlay\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;/s,
  );
});
