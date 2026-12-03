import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createBuildOptions } from "./build-options.mjs";
import { syncExtension } from "./scripts/sync-extension.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));

await mkdir(path.join(root, "dist"), { recursive: true });

await Promise.all([
  build(createBuildOptions(root, { minify: false })),
  build(createBuildOptions(root, { minify: true })),
]);

await syncExtension(root, process.env.EXTENSION_VERSION || undefined);

console.log(
  "Build complete: widget bundles and Chrome/Firefox extension ZIPs in dist/",
);
