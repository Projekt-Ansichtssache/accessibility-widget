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
  assert.match(
    dark,
    /html\.a11y-contrast-dark body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(dark, /background-color: #000 !important;/);
  assert.match(dark, /color: #fff !important;/);
  assert.match(dark, /border-color: #777 !important;/);

  const light = buildGlobalCSS(
    { ...baseState, contrast: "light" },
    (key) => key,
  );
  assert.match(
    light,
    /html\.a11y-contrast-light body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(light, /background-color: #fff !important;/);
  assert.match(light, /color: #000 !important;/);
  assert.match(light, /border-color: #333 !important;/);
});

test("high contrast uses black and yellow with prominent links and focus", () => {
  const css = buildGlobalCSS({ ...baseState, contrast: "high" }, (key) => key);
  assert.match(
    css,
    /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(css, /background-color: #000 !important;/);
  assert.match(css, /color: #ff0 !important;/);
  assert.match(
    css,
    /html\.a11y-contrast-high body :not\(#a11y-widget-root\) a/,
  );
  assert.match(css, /color: #0ff !important;/);
  assert.match(css, /outline: 4px solid #ff0 !important;/);
  assert.doesNotMatch(css, /@media \(prefers-color-scheme: light\)/);
});

test("grayscale remains applied with the visual impairment profile", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "vision", contrast: "high", grayscale: true },
    (key) => key,
  );
  assert.ok(
    css.includes(
      `html.a11y-page-filter body > :not(#a11y-widget-root) {
  filter: contrast(1.2) grayscale(1) !important;`,
    ),
  );
});

test("text alignment excludes images and elements containing media", () => {
  const css = buildGlobalCSS({ ...baseState }, (key) => key);
  assert.match(
    css,
    /body\.a11y-align-left :not\(#a11y-widget-root\) \*:not\(img\).*:not\(:has\(img, picture, svg, video, canvas, iframe, object, embed\)\)/,
  );
  assert.match(
    css,
    /body\.a11y-align-center :not\(#a11y-widget-root\) \*:not\(img\).*:not\(:has\(img, picture, svg, video, canvas, iframe, object, embed\)\)/,
  );
});
