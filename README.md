# Accessibility Widget by Projekt Ansichtssache

Accessibility Widget by Projekt Ansichtssache is a framework-independent browser widget that lets people adjust the presentation and reading experience of a website to suit their needs. It provides controls for text, contrast, focus, motion, and reading support. The project is written in TypeScript and uses esbuild to produce standalone JavaScript bundles; the browser extension packages the same widget for use across sites.

The widget runs in the page, initializes itself when the document is ready, and renders its interface in an open Shadow DOM. It stores preferences in the page's `localStorage`. No framework or runtime package is required by the generated browser bundle.

For website installation and usage, see the [project documentation](https://projekt-ansichtssache.vercel.app/).

The installable WordPress integration is in [`integrations/wordpress`](integrations/wordpress/README.md). Build its ZIP with `npm run build:wordpress`.

## Features

- **Profiles and display:** presets for vision, dyslexia, ADHD, cognitive, motor, and reduced motion and visual effects. The reduced-motion preset lowers animations and visual distractions; it does not detect seizure risks, prevent seizures, or make page content safe. Display controls include text size, line height, letter and word spacing, alignment, reading fonts, contrast, color themes, grayscale, and link or heading highlighting.
- **Motor assistance:** optional large cursor, strong focus ring, target spacing, double-click protection, and dwell click. Dwell click activates supported controls after the pointer remains over them for the configured 500–3000 ms interval (1200 ms by default); double-click protection suppresses a rapid second pointer click on the same target.
- **Widget controls:** place the widget in any corner or drag its trigger to a custom position, optionally keep it open after outside clicks, use `Alt+A` to open or close it and `Alt+R` to toggle the reading ruler.
- **Reading and focus:** reading ruler, focus mode, reading magnifier, reading progress, estimated reading time, page outline, paragraph and sentence highlighting, distraction reduction, Bionic Reading, collapsible long paragraphs, and a Pomodoro timer.
- **Speech and motion:** read selected or page text aloud with speech-rate control and a picker for installed offline voices; reduce animation and respect the system's reduced-motion preference. Speech text is not sent to a remote voice service.
- **Persistence and language:** save settings per site, restore them on later visits, start in German, optionally detect the browser language, and fall back to English for missing translations.

Some options depend on browser support, including speech synthesis, Web Audio, `MutationObserver`, and CSS Custom Highlight. Optional reading fonts are fetched from their configured font providers when selected.

## Accessibility responsibilities

This frontend widget provides optional presentation and reading controls; it does not replace accessible site content or accessible components. It cannot reliably supply missing `alt` text for images or controls, add missing labels to forms, or repair inaccessible third-party widgets. Maintain these in the CMS content and templates (Joomla, WordPress, or TYPO3) and with the third-party provider. See the [integration limitations and troubleshooting guide](docs/src/content/docs/getting-started/introduction.md#what-it-can-and-cannot-do).

## Architecture

`src/index.ts` is the browser entry point. The TypeScript source is organized into `core/` (configuration, state, storage, language, and events), `features/` (individual reading and display behaviors), `ui/` (widget panel and controls), `styles/`, `presets/`, `types/`, and `i18n/`.

`build.mjs` uses esbuild to bundle the entry point as an ES2020 browser IIFE in readable and minified forms. The build also copies the readable bundle into the extension's ignored vendor path and creates Chrome and Firefox ZIP archives. The extension adds background injection and browser controls around the same widget bundle; it is not a separate implementation of the widget.

## Getting started

Requirements: Node.js 22.23.4 or newer and npm for the repository's current development toolchain. From the repository root:

```sh
npm install
npm run dev
```

The watch command builds both widget variants and refreshes the extension vendor bundle and ZIPs as source files change.

## Development

- `npm run dev` — watch TypeScript and translation files, rebuilding the bundles and extension packages after changes.
- `npm run typecheck` — regenerate the locale registry and run TypeScript with `noEmit`.
- `npm run i18n:generate` — regenerate the static locale registry from the JSON dictionaries.
- `npm test` — build the widget and run the Node test suite in `tests/` using Node's built-in test runner.
- `npm run test-server` — start the local manual-testing proxy at `http://localhost:4173` (override with `PORT`). It builds from current sources in memory and watches for changes, so it does not need `dist/` or a concurrent `npm run dev`.

The test server is for local development and manual testing, not production deployment.

## Building

```sh
npm run build
```

The generated output is:

- `dist/accessibility-widget.js` — readable, standalone browser bundle.
- `dist/accessibility-widget.min.js` — minified standalone browser bundle.
- `dist/accessibility-widget-chrome.zip` and `dist/accessibility-widget-firefox.zip` — installable extension archives.
- `extension/vendor/accessibility-widget.js` — synchronized readable bundle used by the extension.

`dist/` and `extension/vendor/accessibility-widget.js` are generated and ignored by Git. Recreate them with the build; do not edit the vendor bundle directly. The CI workflow also builds and uploads these artifacts.

## Internationalization

Widget translations are stored in the repository as JSON dictionaries in `src/i18n/`, named by locale (for example, `en-US.json` and `de-DE.json`). `en-US.json` is the source and fallback dictionary. To add a locale, copy the English dictionary to a correctly named locale file, translate values while retaining keys and placeholders, then run `npm run i18n:generate` or a build. The generated `src/i18n/locales.ts` registry embeds dictionaries into the bundle, so the widget does not fetch locale files at runtime. Missing keys and unknown locales fall back to English.

The extension interface has separate browser-message translations in `extension/_locales/`.

## Browser extension

The extension injects the bundled widget into supported HTTP and HTTPS tabs and provides global activation and per-domain controls. Its Manifest V3 configuration is packaged for Chrome and Firefox. See [extension/README.md](extension/README.md) for loading, development, and packaging instructions.

## Contributing

Contributions can be made through the repository's issue tracker and pull requests. Before submitting a change, run `npm run typecheck` and `npm test`; for changes to the extension, load it in the target browser and verify the popup, settings page, and injection behavior. Keep generated build artifacts out of source changes.

## License

Code is distributed under the [MIT License](LICENSE-CODE). Other project materials are licensed under the [Creative Commons Attribution 4.0 International License](LICENSE).
