import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Locale used as the source language and as the fallback for missing translations. */
export const DEFAULT_LOCALE = "en-US";

const GENERATED_FILE = "locales.ts";
const LOCALE_FILE_PATTERN = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*\.json$/;

function getI18nDirectory(root) {
  return path.join(root, "src", "i18n");
}

/**
 * Returns every locale file in `src/i18n`, sorted by locale code. The filename
 * (without `.json`) is the locale code, so adding a file is all that is needed
 * to make a new language available.
 */
export function listLocaleFiles(root) {
  const directory = getI18nDirectory(root);
  if (!existsSync(directory)) {
    throw new Error(`i18n directory not found: ${directory}`);
  }

  const files = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  for (const file of files) {
    if (!LOCALE_FILE_PATTERN.test(file)) {
      throw new Error(
        `Invalid locale filename "${file}". Use a locale code such as "en-US.json".`,
      );
    }
  }

  const locales = files.map((file) => file.slice(0, -".json".length));
  if (!locales.includes(DEFAULT_LOCALE)) {
    throw new Error(
      `Missing fallback locale ${DEFAULT_LOCALE}.json in ${directory}.`,
    );
  }

  return { directory, files, locales };
}

function buildRegistrySource(files, locales) {
  const lines = [
    "// AUTO-GENERATED FILE - DO NOT EDIT MANUALLY.",
    "// Add or remove JSON files in src/i18n and run `npm run i18n:generate`",
    "// (also runs automatically before builds and type checks).",
    "",
  ];

  files.forEach((file, index) => {
    lines.push(`import locale${index} from "./${file}";`);
  });

  lines.push(
    "",
    `export const DEFAULT_LOCALE = ${JSON.stringify(DEFAULT_LOCALE)} as const;`,
    "",
    "export const dictionaries = {",
  );

  locales.forEach((locale, index) => {
    lines.push(`  ${JSON.stringify(locale)}: locale${index},`);
  });

  lines.push(
    "} as const;",
    "",
    "export type LocaleCode = keyof typeof dictionaries;",
    "",
    "export const AVAILABLE_LOCALES: readonly LocaleCode[] = Object.keys(",
    "  dictionaries,",
    ").sort() as LocaleCode[];",
    "",
    "export function isLocaleCode(value: unknown): value is LocaleCode {",
    '  return typeof value === "string" && Object.prototype.hasOwnProperty.call(dictionaries, value);',
    "}",
    "",
  );

  return lines.join("\n");
}

/**
 * Generates the static locale registry. esbuild cannot execute
 * `import.meta.glob`, so the registry is written from the files present in
 * `src/i18n` before each build. The generated imports keep every dictionary
 * embedded in the standalone bundle (no runtime fetch).
 */
export function generateLocaleRegistry(root) {
  const { directory, files, locales } = listLocaleFiles(root);
  const source = buildRegistrySource(files, locales);
  const outputFile = path.join(directory, GENERATED_FILE);
  const current = existsSync(outputFile)
    ? readFileSync(outputFile, "utf8")
    : null;
  const changed = current !== source;

  if (changed) writeFileSync(outputFile, source, "utf8");

  return { outputFile, files, locales, changed };
}

const isDirectRun =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const { locales, outputFile, changed } = generateLocaleRegistry(root);
  const action = changed ? "Generated" : "Up to date:";
  console.log(
    `${action} ${path.relative(root, outputFile)} (${locales.join(", ")})`,
  );
}
