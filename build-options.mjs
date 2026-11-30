import path from "node:path";
import { generateLocaleRegistry } from "./scripts/generate-i18n.mjs";

/**
 * Shared esbuild options for the readable and minified distributions.
 * Both bundles are generated from the TypeScript sources into `dist/`.
 */
export function createBuildOptions(root, { minify }) {
  return {
    entryPoints: [path.join(root, "src", "index.ts")],
    outfile: path.join(
      root,
      "dist",
      minify ? "accessibility-widget.min.js" : "accessibility-widget.js",
    ),
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    minify,
    legalComments: minify ? "none" : "inline",
    charset: "utf8",
    logLevel: "info",
    plugins: [
      {
        name: "i18n-locale-registry",
        setup(build) {
          // esbuild has no `import.meta.glob`; regenerate the static registry
          // from the JSON files before each build instead.
          build.onStart(() => {
            generateLocaleRegistry(root);
          });
        },
      },
    ],
  };
}
