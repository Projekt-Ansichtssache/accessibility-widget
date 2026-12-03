import path from "node:path";
import { generateLocaleRegistry } from "./scripts/generate-i18n.mjs";

/**
 * Shared esbuild options for the readable and minified distributions.
 * Both bundles are generated from the TypeScript sources into `dist/`.
 */
export function createBuildOptions(
  root,
  { minify, fontMode = "external" } = {},
) {
  const outfile =
    fontMode === "external"
      ? path.join(
          root,
          "dist",
          minify ? "accessibility-widget.min.js" : "accessibility-widget.js",
        )
      : fontMode === "self-hosted"
        ? path.join(root, "dist", "self-hosted", "accessibility-widget.min.js")
        : path.join(root, "dist", "accessibility-widget.embedded-fonts.min.js");

  return {
    entryPoints: [path.join(root, "src", "index.ts")],
    outfile,
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    minify: fontMode === "external" ? minify : true,
    legalComments: minify ? "none" : "inline",
    charset: "utf8",
    logLevel: "info",
    define: {
      __A11Y_FONT_MODE__: JSON.stringify(fontMode),
    },
    loader: {
      ".woff2": fontMode === "self-hosted" ? "file" : "dataurl",
    },
    ...(fontMode === "self-hosted"
      ? { assetNames: "fonts/[name]-[hash]", publicPath: "./" }
      : {}),
    plugins: [
      {
        name: "select-font-delivery-variant",
        setup(build) {
          build.onResolve({ filter: /(^|\/)styles\/fonts$/ }, () => ({
            path: path.join(
              root,
              "src",
              "styles",
              fontMode === "external" ? "fonts.ts" : "fonts-bundled.ts",
            ),
          }));
        },
      },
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
