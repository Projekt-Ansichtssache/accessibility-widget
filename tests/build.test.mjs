import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const readablePath = path.join(root, "dist", "accessibility-widget.js");
const minifiedPath = path.join(root, "dist", "accessibility-widget.min.js");

const readable = readFileSync(readablePath, "utf8");
const minified = readFileSync(minifiedPath, "utf8");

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

test("generated bundles are not written back to the repository root", () => {
  assert.equal(existsSync(path.join(root, "accessibility-widget.js")), false);
});
