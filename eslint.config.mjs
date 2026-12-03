import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  // Generierte und externe Dateien ignorieren
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/coverage/**",
      "**/.astro/**",
      "extension/vendor/**",
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Browser-Umgebung
  {
    files: ["extension/**/*.{js,mjs,ts}", "docs/public/preview/**/*.js"],
    languageOptions: {
      globals: globals.browser,
    },
  },

  // Node.js-Umgebung
  {
    files: [
      "build.mjs",
      "scripts/**/*.{js,mjs,cjs}",
      "tests/**/*.{js,mjs,cjs}",
      "test-server.js",
      "watch.mjs",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },

  {
    files: ["test-server.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },

  // Prettier-Kompatibilität
  prettier,
);
