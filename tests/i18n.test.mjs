import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const sourceRoot = path.join(root, "src");
const dictionaries = {
  de: JSON.parse(readFileSync(path.join(sourceRoot, "i18n", "de-DE.json"), "utf8")),
  en: JSON.parse(readFileSync(path.join(sourceRoot, "i18n", "en-US.json"), "utf8")),
};

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

test("German and English dictionaries share the same semantic keys", () => {
  const deKeys = Object.keys(dictionaries.de).sort();
  const enKeys = Object.keys(dictionaries.en).sort();
  assert.deepEqual(enKeys, deKeys);
  assert.ok(deKeys.length > 100, "expected the full UI vocabulary to be migrated");

  for (const [language, dictionary] of Object.entries(dictionaries)) {
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, "string", `${language}.${key} must be a string`);
      assert.ok(value.trim().length > 0, `${language}.${key} must not be empty`);
    }
  }
});

test("interpolation placeholders match between locales", () => {
  const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const [key, german] of Object.entries(dictionaries.de)) {
    assert.deepEqual(
      placeholders(dictionaries.en[key]),
      placeholders(german),
      `placeholders differ for ${key}`,
    );
  }
});

test("all literal translation keys used in source code exist in German", () => {
  const files = walk(sourceRoot).filter((file) => file.endsWith(".ts"));
  const patterns = [
    /\bt\(\s*"([^"]+)"/g,
    /data-i18n(?:-label|-title|-valuetext)?="([^"]+)"/g,
    /(?:labelKey|ariaKey|downKey|upKey|resetKey)\s*:\s*"([^"]+)"/g,
  ];
  const used = new Set();

  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const pattern of patterns) {
      for (const match of source.matchAll(pattern)) {
        if (!match[1].includes("$") && !match[1].includes("{")) used.add(match[1]);
      }
    }
  }

  const missing = [...used].filter((key) => !Object.hasOwn(dictionaries.de, key));
  assert.deepEqual(missing, [], "source contains keys missing from de-DE.json");
});
