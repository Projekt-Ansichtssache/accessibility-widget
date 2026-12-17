import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const readablePath = path.join(root, "dist", "accessibility-widget.js");
const minifiedPath = path.join(root, "dist", "accessibility-widget.min.js");
const embeddedPath = path.join(
  root,
  "dist",
  "accessibility-widget.embedded-fonts.min.js",
);
const selfHostedDir = path.join(root, "dist", "self-hosted");
const selfHostedPath = path.join(selfHostedDir, "accessibility-widget.min.js");

const readable = readFileSync(readablePath, "utf8");
const minified = readFileSync(minifiedPath, "utf8");
const embedded = readFileSync(embeddedPath, "utf8");
const selfHosted = readFileSync(selfHostedPath, "utf8");

test("both standalone IIFE bundles are produced", () => {
  assert.match(
    readable,
    /^\s*"use strict";\s*\(\(\)\s*=>\s*\{/,
    "readable build is not an IIFE",
  );
  assert.match(
    minified,
    /^\s*"use strict";\s*\(\(\)\s*=>\s*\{/,
    "minified build is not an IIFE",
  );
  for (const bundle of [readable, minified]) {
    assert.doesNotMatch(
      bundle,
      /^\s*(?:import|export)\s/m,
      "bundle contains ESM syntax",
    );
    assert.doesNotMatch(
      bundle,
      /\brequire\(["'][^"']+["']\)/,
      "bundle has external requires",
    );
    assert.ok(bundle.includes("a11y-widget-state"));
    assert.ok(bundle.includes("a11y-widget-root"));
    assert.ok(
      bundle.includes("projekt-ansichtssache.accessibility-widget.initialized"),
    );
  }
  assert.ok(
    statSync(minifiedPath).size < statSync(readablePath).size,
    "minified build should be smaller",
  );
});

test("widget panel scroll does not chain to the page", () => {
  for (const bundle of [readable, minified]) {
    assert.match(bundle, /overscroll-behavior(?:-y)?:\s*contain/);
  }
});

test("German and English UI text is embedded at build time", () => {
  for (const bundle of [readable, minified]) {
    assert.ok(bundle.includes("Barrierefreiheits-Einstellungen"));
    assert.ok(bundle.includes("Open accessibility settings"));
    assert.doesNotMatch(
      bundle,
      /\bfetch\s*\(/,
      "i18n must not use runtime requests",
    );
  }
});

test("the three font-delivery builds use their intended sources", () => {
  const externalFontOrigins =
    /fonts\.googleapis\.com|fonts\.gstatic\.com|raw\.githubusercontent\.com/;
  assert.match(minified, externalFontOrigins);
  assert.doesNotMatch(selfHosted, externalFontOrigins);
  assert.doesNotMatch(embedded, externalFontOrigins);

  assert.match(selfHosted, /fonts\/[a-z-]+-[A-Z0-9]+\.woff2/);
  assert.match(embedded, /data:font\/woff2;base64,/);

  const fontFiles = readdirSync(path.join(selfHostedDir, "fonts")).filter(
    (file) => file.endsWith(".woff2"),
  );
  assert.equal(fontFiles.length, 9);
  for (const file of fontFiles) {
    assert.ok(selfHosted.includes(file), `self-hosted bundle omits ${file}`);
  }
  assert.ok(
    readFileSync(
      path.join(selfHostedDir, "THIRD-PARTY-NOTICES.txt"),
      "utf8",
    ).includes("SIL OPEN FONT LICENSE"),
  );
  assert.ok(embedded.includes("SIL OPEN FONT LICENSE"));
});

test("generated bundles are not written back to the repository root", () => {
  assert.equal(existsSync(path.join(root, "accessibility-widget.js")), false);
});
