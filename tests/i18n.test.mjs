import assert from "node:assert/strict";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import { generateLocaleRegistry } from "../scripts/generate-i18n.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const sourceRoot = path.join(root, "src");
const i18nRoot = path.join(sourceRoot, "i18n");
const localeFiles = readdirSync(i18nRoot)
  .filter((file) => file.endsWith(".json"))
  .sort();
const locales = localeFiles.map((file) => file.slice(0, -".json".length));
const dictionaries = Object.fromEntries(
  localeFiles.map((file) => [
    file.slice(0, -".json".length),
    JSON.parse(readFileSync(path.join(i18nRoot, file), "utf8")),
  ]),
);
const sourceDictionary = dictionaries["en-US"];
const sourceKeys = Object.keys(sourceDictionary).sort();

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

async function bundleModule(entryPoint) {
  const bundled = await build({
    entryPoints: [entryPoint],
    bundle: true,
    format: "esm",
    platform: "neutral",
    write: false,
    logLevel: "silent",
  });
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
  return import(moduleUrl);
}

function placeholders(value) {
  return [...String(value).matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort();
}

test("the English source dictionary is present", () => {
  assert.ok(locales.includes("en-US"));
  assert.ok(sourceKeys.length > 100, "expected the full UI vocabulary");
});

test("range stepper labels are localized", () => {
  assert.equal(sourceDictionary.decreaseValue, "− Decrease value");
  assert.equal(sourceDictionary.increaseValue, "+ Increase value");

  for (const locale of locales) {
    if (Object.keys(dictionaries[locale]).length === 0) continue;
    assert.match(dictionaries[locale].decreaseValue, /^− /);
    assert.match(dictionaries[locale].increaseValue, /^\+ /);
  }
});

test("the motion preset is described by its effects rather than a medical condition", () => {
  assert.match(sourceDictionary.reduceMotionProfile, /motion|visual effects/i);
  assert.doesNotMatch(
    sourceDictionary.reduceMotionProfile,
    /epilepsy|seizure/i,
  );
  assert.match(dictionaries["de-DE"].reduceMotionProfile, /Bewegung/);
});

test("every profile tooltip has a non-empty translation in every supported locale", () => {
  const keys = [
    "visualImpairmentDescription",
    "dyslexiaDescription",
    "adhdModeDescription",
    "motorSkillsDescription",
    "cognitiveDescription",
    "reduceMotionProfileDescription",
  ];
  for (const locale of locales) {
    for (const key of keys) {
      assert.equal(
        typeof dictionaries[locale][key],
        "string",
        `${locale}.${key} must exist`,
      );
      assert.ok(
        dictionaries[locale][key].trim(),
        `${locale}.${key} must not be empty`,
      );
    }
  }
});

test("non-empty locale catalogs share the English key set", () => {
  for (const locale of locales) {
    const dictionary = dictionaries[locale];
    // Empty catalogs are valid placeholders: the runtime falls back to English.
    if (Object.keys(dictionary).length === 0) continue;

    assert.deepEqual(
      Object.keys(dictionary).sort(),
      sourceKeys,
      `${locale} does not contain the same keys as en-US`,
    );

    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, "string", `${locale}.${key} must be a string`);
      assert.ok(value.trim().length > 0, `${locale}.${key} must not be empty`);
    }
  }
});

test("interpolation placeholders match between the source and translations", () => {
  for (const locale of locales) {
    if (locale === "en-US" || Object.keys(dictionaries[locale]).length === 0)
      continue;
    for (const [key, source] of Object.entries(sourceDictionary)) {
      assert.deepEqual(
        placeholders(dictionaries[locale][key]),
        placeholders(source),
        `placeholders differ for ${locale}.${key}`,
      );
    }
  }
});

test("empty locale catalogs fall back to English, including interpolation", async () => {
  const module = await bundleModule(path.join(i18nRoot, "index.ts"));
  const emptyLocales = locales.filter(
    (locale) => Object.keys(dictionaries[locale]).length === 0,
  );

  for (const locale of emptyLocales) {
    assert.equal(
      module.t("settings", undefined, locale),
      sourceDictionary.settings,
    );
    assert.equal(
      module.t("readingProgressPercentLabel", { percent: 42 }, locale),
      sourceDictionary.readingProgressPercentLabel.replace("{percent}", "42"),
    );
  }
});

test("all literal translation keys used in source code exist in English", () => {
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
        if (!match[1].includes("$") && !match[1].includes("{"))
          used.add(match[1]);
      }
    }
  }

  const missing = [...used].filter(
    (key) => !Object.hasOwn(sourceDictionary, key),
  );
  assert.deepEqual(missing, [], "source contains keys missing from en-US.json");
});

test("new locale files are discovered and missing keys fall back to English", async () => {
  const temporaryRoot = mkdtempSync(path.join(os.tmpdir(), "a11y-i18n-"));
  const temporaryI18n = path.join(temporaryRoot, "src", "i18n");

  try {
    mkdirSync(temporaryI18n, { recursive: true });
    cpSync(
      path.join(i18nRoot, "index.ts"),
      path.join(temporaryI18n, "index.ts"),
    );
    writeFileSync(
      path.join(temporaryI18n, "en-US.json"),
      readFileSync(path.join(i18nRoot, "en-US.json")),
    );

    const partialGerman = { ...dictionaries["de-DE"] };
    delete partialGerman.settings;
    writeFileSync(
      path.join(temporaryI18n, "de-DE.json"),
      JSON.stringify(partialGerman),
    );

    // A completely new file must be picked up without touching any TypeScript.
    writeFileSync(
      path.join(temporaryI18n, "it-IT.json"),
      JSON.stringify(sourceDictionary),
    );

    const generated = generateLocaleRegistry(temporaryRoot);
    assert.deepEqual(generated.locales, ["de-DE", "en-US", "it-IT"]);
    assert.match(
      readFileSync(path.join(temporaryI18n, "locales.ts"), "utf8"),
      /"it-IT": locale\d+/,
    );

    const module = await bundleModule(path.join(temporaryI18n, "index.ts"));
    assert.deepEqual(
      [...module.AVAILABLE_LOCALES],
      ["de-DE", "en-US", "it-IT"],
    );

    assert.equal(
      module.t("settings", undefined, "de-DE"),
      sourceDictionary.settings,
      "a missing German key must fall back to English",
    );
    assert.equal(
      module.t("openSettings", undefined, "de-DE"),
      dictionaries["de-DE"].openSettings,
      "existing translations must still be used",
    );
    assert.equal(
      module.t("settings", undefined, "it-IT"),
      sourceDictionary.settings,
    );
    assert.equal(module.t("settings"), sourceDictionary.settings);
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
});

test("unknown locale codes fall back to English instead of throwing", async () => {
  const module = await bundleModule(path.join(i18nRoot, "index.ts"));
  assert.equal(
    module.t("settings", undefined, "xx-XX"),
    sourceDictionary.settings,
  );
  assert.equal(
    module.t("readingProgressPercentLabel", { percent: 42 }, "xx-XX"),
    sourceDictionary.readingProgressPercentLabel.replace("{percent}", "42"),
  );
});

test("automatic language detection handles exact, prefixed and unknown tags", async () => {
  const { detectLanguage, getLanguageOptions, normalizeLanguage } =
    await bundleModule(path.join(sourceRoot, "core", "language.ts"));
  const originalNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    "navigator",
  );
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );

  function withBrowserLanguages(languages, language) {
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      writable: true,
      value: { languages, language },
    });
  }

  function withPageLanguage(lang) {
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { documentElement: { lang } },
    });
  }

  try {
    withPageLanguage("");
    withBrowserLanguages(["de-DE"], "de-DE");
    assert.equal(detectLanguage("auto"), "de-DE");

    withBrowserLanguages(["de-AT"], "de-AT");
    assert.equal(detectLanguage("auto"), "de-DE");

    withBrowserLanguages(["en-GB"], "en-GB");
    assert.equal(detectLanguage("auto"), "en-US");

    withBrowserLanguages(["DE_de"], "DE_de");
    assert.equal(detectLanguage("auto"), "de-DE");

    withBrowserLanguages(["nl-NL"], "nl-NL");
    withPageLanguage("de");
    assert.equal(detectLanguage("auto"), "de-DE");
    withPageLanguage("de-DE");
    assert.equal(detectLanguage("auto"), "de-DE");
    withPageLanguage("nl");
    assert.equal(detectLanguage("auto"), "nl-NL");
    withPageLanguage("nl-NL");
    assert.equal(detectLanguage("auto"), "nl-NL");
    assert.equal(normalizeLanguage("nl"), "nl-NL");
    assert.equal(normalizeLanguage("nl-NL"), "nl-NL");

    withPageLanguage("nl-NL");
    withBrowserLanguages(["de-DE"], "de-DE");
    assert.equal(detectLanguage("en-US"), "en-US", "manual choice wins");
    assert.equal(detectLanguage("de"), "de-DE", "manual alias wins");

    withPageLanguage("");
    withBrowserLanguages([], "en-GB");
    assert.equal(detectLanguage("auto"), "en-US");

    withBrowserLanguages(["pt-BR"], "pt-BR");
    assert.equal(detectLanguage("auto"), "en-US");

    assert.equal(normalizeLanguage("de"), "de-DE");
    assert.equal(normalizeLanguage("en"), "en-US");
    assert.equal(normalizeLanguage("xx-XX"), "auto");

    const options = getLanguageOptions("en-US");
    assert.deepEqual(
      options.map((option) => option.value).sort(),
      [...locales].sort(),
    );
    if (typeof Intl.DisplayNames === "function") {
      assert.equal(
        options.find((option) => option.value === "de-DE").label,
        new Intl.DisplayNames(["en-US"], { type: "language" }).of("de-DE"),
      );
    }
    for (const option of options) {
      assert.ok(option.label.trim().length > 0);
      assert.notEqual(option.label, option.value);
    }
  } finally {
    if (originalNavigator) {
      Object.defineProperty(globalThis, "navigator", originalNavigator);
    } else {
      delete globalThis.navigator;
    }
    if (originalDocument) {
      Object.defineProperty(globalThis, "document", originalDocument);
    } else {
      delete globalThis.document;
    }
  }
});
