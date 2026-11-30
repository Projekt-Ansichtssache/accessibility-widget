import { watch } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { context } from "esbuild";
import { createBuildOptions } from "./build-options.mjs";
import { generateLocaleRegistry } from "./scripts/generate-i18n.mjs";
import { syncExtension } from "./scripts/sync-extension.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const readableOptions = createBuildOptions(root, { minify: false });
readableOptions.plugins.push({
  name: "copy-widget-to-extension",
  setup(build) {
    build.onEnd(async (result) => {
      if (result.errors.length === 0) await syncExtension(root);
    });
  },
});
const contexts = await Promise.all([
  context(readableOptions),
  context(createBuildOptions(root, { minify: true })),
]);

await Promise.all(contexts.map((ctx) => ctx.watch()));

// esbuild only watches files that are part of the current build graph. A new
// locale JSON file is not in the graph until the generated registry changes,
// so watch the i18n directory explicitly as well.
const localeWatcher = watch(
  path.join(root, "src", "i18n"),
  { persistent: false },
  (_event, filename) => {
    if (!filename || !filename.endsWith(".json")) return;
    try {
      // Writing a changed registry updates a file in the esbuild graph, which
      // triggers the regular watch rebuild.
      generateLocaleRegistry(root);
    } catch (error) {
      console.error("[i18n] Could not reload locale files:", error.message);
    }
  },
);

console.log("Watching src/**/*.ts and src/**/*.json — press Ctrl+C to stop.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  localeWatcher.close();
  for (const ctx of contexts) await ctx.dispose();
  process.exit(0);
}

process.once("SIGINT", stop);
process.once("SIGTERM", stop);
