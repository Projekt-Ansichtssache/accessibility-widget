import { copyFile } from "node:fs/promises";
import path from "node:path";

/**
 * Shared esbuild options for the readable and minified distributions.
 * The compatibility alias keeps the historical root script URL working.
 */
export function createBuildOptions(root, { minify }) {
  const outfile = path.join(
    root,
    "dist",
    minify ? "accessibility-widget.min.js" : "accessibility-widget.js",
  );

  return {
    entryPoints: [path.join(root, "src", "index.ts")],
    outfile,
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    minify,
    legalComments: minify ? "none" : "inline",
    charset: "utf8",
    logLevel: "info",
    plugins: minify
      ? []
      : [
          {
            name: "root-compatibility-alias",
            setup(build) {
              build.onEnd(async (result) => {
                if (result.errors.length > 0) return;
                await copyFile(outfile, path.join(root, "accessibility-widget.js"));
              });
            },
          },
        ],
  };
}
