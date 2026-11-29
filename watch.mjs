import path from "node:path";
import { fileURLToPath } from "node:url";
import { context } from "esbuild";
import { createBuildOptions } from "./build-options.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const contexts = await Promise.all([
  context(createBuildOptions(root, { minify: false })),
  context(createBuildOptions(root, { minify: true })),
]);

await Promise.all(contexts.map((ctx) => ctx.watch()));

console.log("Watching src/**/*.ts and src/**/*.json — press Ctrl+C to stop.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  for (const ctx of contexts) await ctx.dispose();
  process.exit(0);
}

process.once("SIGINT", stop);
process.once("SIGTERM", stop);
