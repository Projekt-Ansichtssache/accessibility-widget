import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createBuildOptions } from "./build-options.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));

await mkdir(path.join(root, "dist"), { recursive: true });

await Promise.all([
  build(createBuildOptions(root, { minify: false })),
  build(createBuildOptions(root, { minify: true })),
]);

console.log("Build complete: dist/accessibility-widget.js, dist/accessibility-widget.min.js");
