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
  const highContrastRules = css.slice(
    css.indexOf("html.a11y-contrast-high {"),
    css.indexOf("/* ── Text alignment"),
  );
  assert.match(
    css,
    /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(css, /background-color: #000 !important;/);
  assert.match(css, /color: #ff0 !important;/);
  assert.match(
    highContrastRules,
    /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \* \{\s*background-color: transparent !important;/,
  );
  assert.match(
    css,
    /html\.a11y-contrast-high body :not\(#a11y-widget-root\) a/,
  );
  assert.match(css, /color: #0ff !important;/);
  assert.match(css, /outline: 4px solid #ff0 !important;/);
  assert.doesNotMatch(highContrastRules, /background-image:\s*none/);
  assert.doesNotMatch(css, /@media \(prefers-color-scheme: light\)/);
});

test("reading background themes do not paint over whole content sections", () => {
  const css = buildGlobalCSS(
    { ...baseState, colorTheme: "cream" },
    (key) => key,
  );
  const creamRules = css.slice(
    css.indexOf("body.a11y-background-cream"),
    css.indexOf("body.a11y-word-spacing"),
  );

  assert.match(creamRules, /body\.a11y-background-cream \{/);
  assert.match(creamRules, /:is\(p, li, blockquote\)/);
  assert.doesNotMatch(creamRules, /:is\(main|section|article/);
  assert.doesNotMatch(creamRules, /> :not\(#a11y-widget-root\)/);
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

test("keyboard navigation gives page controls a visible focus indicator", () => {
  const css = buildGlobalCSS({ ...baseState }, (key) => key);
  assert.match(
    css,
    /body:is\([\s\S]*\.a11y-keyboard-navigation[\s\S]*\)\s*:not\(#a11y-widget-root\)\s*:focus-visible\s*\{\s*outline: 3px solid #005fcc !important;/,
  );
});

test("cognitive profile rules exclude the widget root", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "kognitiv" },
    (key) => key,
  );
  const cognitiveRules = css.slice(
    css.indexOf("/* Cognitive */"),
    css.indexOf("/* Epilepsy"),
  );

  assert.match(
    cognitiveRules,
    /body\.a11y-profile-kognitiv:not\(#a11y-widget-root\),\s*body\.a11y-profile-kognitiv:not\(#a11y-widget-root\) \*:not\(#a11y-widget-root\) \{/,
  );
  assert.match(cognitiveRules, /font-family: .* !important;/);
  assert.match(cognitiveRules, /line-height: .* !important;/);
  assert.doesNotMatch(cognitiveRules, /letter-spacing:/);
  assert.doesNotMatch(
    cognitiveRules,
    /body\.a11y-profile-kognitiv\s+#a11y-widget-root/,
  );
});

test("larger controls meet target dimensions without oversized forced styling", () => {
  const css = buildGlobalCSS(
    { ...baseState, largeTargets: true },
    (key) => key,
  );
  const targetRules = css.slice(
    css.indexOf("/* Larger targets"),
    css.indexOf("/* Cognitive */"),
  );

  assert.match(
    targetRules,
    /body\.a11y-large-targets :not\(#a11y-widget-root\):is\(a, button, input, select, textarea, \[role="button"\], \[role="link"\], \[onclick\]\)/,
  );
  assert.match(targetRules, /min-height: 48px !important;/);
  assert.match(targetRules, /min-width: 48px !important;/);
  assert.doesNotMatch(targetRules, /padding:\s*12px 18px/);
  assert.doesNotMatch(targetRules, /font-size:\s*1\.1em/);
  assert.doesNotMatch(
    targetRules,
    /body\.a11y-large-targets\s+#a11y-widget-root/,
  );
});

test("motor options emit large cursor, stronger focus, and target spacing CSS", () => {
  const css = buildGlobalCSS(
    {
      ...baseState,
      largeCursor: true,
      strongFocusRing: true,
      targetSpacing: true,
    },
    (key) => key,
  );

  assert.match(
    css,
    /cursor: url\("data:image\/svg\+xml,[^"]+"\) 8 3, auto !important;/,
  );
  assert.match(
    css,
    /body :not\(#a11y-widget-root\):focus-visible\s*\{\s*outline: 4px solid #ff6600 !important;\s*outline-offset: 4px !important;/,
  );
  assert.match(
    css,
    /body :not\(#a11y-widget-root\):is\(a, button, input, select, textarea, \[role="button"\], \[onclick\]\)\s*\{\s*margin: 0\.25em !important;/,
  );
  assert.doesNotMatch(css, /padding: 12px 18px !important;/);
  assert.doesNotMatch(css, /font-size: 1\.1em !important;/);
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

test("epilepsy profile stops animations with animation: none", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "epilepsie" },
    (key) => key,
  );
  const epilepsyRules = css.slice(
    css.indexOf("/* Epilepsy – kill animations */"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(epilepsyRules, /animation:\s*none\s*!important;/);
  assert.match(epilepsyRules, /transition-duration:\s*0\.001s\s*!important;/);
  assert.match(epilepsyRules, /\*::marker/);
  assert.doesNotMatch(epilepsyRules, /animation-duration:/);
  assert.doesNotMatch(epilepsyRules, /animation-iteration-count:/);
});

test("epilepsy profile neutralizes parallax and marquee/blink", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "epilepsie" },
    (key) => key,
  );
  const epilepsyRules = css.slice(
    css.indexOf("/* Epilepsy – kill animations */"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(
    epilepsyRules,
    /body\.a11y-profile-epilepsie\s+:not\(#a11y-widget-root\)\s+:is\(\[data-parallax\],\s*\[class\*="parallax"\]\)/,
  );
  assert.match(epilepsyRules, /background-attachment:\s*scroll\s*!important;/);
  assert.match(epilepsyRules, /transform:\s*none\s*!important;/);
  assert.match(epilepsyRules, /marquee/);
  assert.match(epilepsyRules, /blink/);
  assert.match(epilepsyRules, /animation:\s*none\s*!important;/);
});

test("prefers-reduced-motion uses animation: none", () => {
  const css = buildGlobalCSS(baseState, (key) => key);
  const mediaRules = css.slice(
    css.indexOf("@media (prefers-reduced-motion: reduce)"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(mediaRules, /animation:\s*none\s*!important;/);
  assert.match(mediaRules, /transition-duration:\s*0\.001s\s*!important;/);
  assert.match(mediaRules, /\*::marker/);
  assert.doesNotMatch(mediaRules, /animation-duration:/);
});
