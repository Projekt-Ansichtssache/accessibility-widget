import assert from "node:assert/strict";
import { build } from "esbuild";
import test from "node:test";

const bundled = await build({
  entryPoints: ["src/styles/global.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { buildGlobalCSS } = await import(moduleUrl);

const baseState = {
  contrast: "normal",
  textSize: 100,
  lineHeight: 100,
  letterSpacing: 100,
  wordSpacing: 100,
  readingFont: "system",
  profile: null,
  grayscale: false,
  colorTheme: "normal",
  reducedSaturation: false,
};

test("dark and light contrast override page colors, backgrounds, and borders", () => {
  const dark = buildGlobalCSS({ ...baseState, contrast: "dark" }, (key) => key);
  assert.match(dark, /html\.a11y-contrast-dark body > :not\(#a11y-widget-root\) \*/);
  assert.match(dark, /background-color: #1a1a2e !important;/);
  assert.match(dark, /color: #e0e0e0 !important;/);
  assert.match(dark, /border-color: #444 !important;/);

  const light = buildGlobalCSS({ ...baseState, contrast: "light" }, (key) => key);
  assert.match(light, /html\.a11y-contrast-light body > :not\(#a11y-widget-root\) \*/);
  assert.match(light, /background-color: #fdfdfd !important;/);
  assert.match(light, /color: #222 !important;/);
  assert.match(light, /border-color: #555 !important;/);
});

test("high contrast remains black and white regardless of system color preference", () => {
  const css = buildGlobalCSS({ ...baseState, contrast: "high" }, (key) => key);
  assert.match(css, /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \*/);
  assert.match(css, /background-color: #000 !important;/);
  assert.match(css, /color: #fff !important;/);
  assert.doesNotMatch(css, /@media \(prefers-color-scheme: light\)/);
});
