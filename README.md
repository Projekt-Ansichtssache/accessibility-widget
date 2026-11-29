# Accessibility Widget

A standalone, framework-free accessibility widget for websites. The source code is written in TypeScript and built with esbuild into two standalone browser scripts: `dist/accessibility-widget.js` (readable) and `dist/accessibility-widget.min.js` (minified). Both builds are IIFEs and have no runtime dependencies.

## Features

- Profiles for visual impairment, dyslexia, ADHD, motor impairments, cognitive support, and epilepsy
- Display options: contrast, font size, line/letter/word spacing, alignment, fonts, and color themes
- Reading aids: reading progress, reading time, reading ruler, focus mask, magnifier, paragraph/heading highlighting, and page outline
- Text-to-speech with speed control and optional sentence highlighting
- Distraction reduction, Bionic Reading, collapsible long paragraphs, and a focus timer
- Settings and the active profile are stored in `localStorage` and restored automatically
- Automatic adaptation to the system's light or dark color scheme, with the option to set it manually
- Keyboard-accessible interface in the Shadow DOM and support for `prefers-reduced-motion`

Some features depend on browser APIs, including the Web Speech API, Web Audio API, and CSS Custom Highlight API.

## Prerequisites

- Node.js 18 or newer (CI uses Node.js 20)
- npm (included with Node.js)

For use in the browser, only a build is required; there are no runtime dependencies.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Watch mode rebuilds automatically whenever a file under `src/` changes.

## Build

```bash
npm run build
```

Produces `dist/accessibility-widget.js` and `dist/accessibility-widget.min.js`.

## Type checking

```bash
npm run typecheck
```

Runs TypeScript according to `tsconfig.json` with `strict` and `noEmit`.

## Tests

- `npm test` builds the widget and then runs the unit tests (`tests/*.test.mjs`) with the built-in Node test runner (state migration, i18n keys, build artifacts).
- `npm run test-server` starts the local test server at `http://localhost:4173` (configurable via the `PORT` environment variable). It loads a target page through a local proxy and injects the widget build; additional paths of the target page go through the same proxy session. The menu in the bottom right lets you change the address, reset the target page, and temporarily hide the widget. The test server requires an existing build and otherwise aborts with a hint to run `npm run build`.

The test server is intended for development and manual testing only, not for production use.

## Integration

For a local or self-hosted copy:

```html
<script src="dist/accessibility-widget.min.js" defer></script>
```

The widget initializes automatically as soon as the document is ready. If you need the readable variant, include `dist/accessibility-widget.js`. For existing integrations using the old URL, the same readable variant is additionally copied to `accessibility-widget.js` in the repository root during the build; new integrations should use the `dist/` path.

### CDN

```html
<script src="https://cdn.jsdelivr.net/gh/Projekt-Ansichtssache/accessibility-widget@main/dist/accessibility-widget.min.js" defer></script>
```

Alternatively, directly via GitHub:

```
https://raw.githubusercontent.com/Projekt-Ansichtssache/accessibility-widget/main/dist/accessibility-widget.min.js
```

For production environments, the CDN URL should be pinned to a verified commit rather than `main`.

### Self-hosting

Copy `dist/accessibility-widget.min.js` into your web project and include the file with a `<script>` tag. The file must be served with a JavaScript MIME type. No other files or external requests are needed.

## Browser extension

`.github/workflows/sync-extension.yml` builds the widget and copies `dist/accessibility-widget.min.js` into the extension repository at `vendor/accessibility-widget.js` (`extension/vendor/accessibility-widget.js` in the workflow checkout). A pull request against `main` is then created or an existing one updated.

## Internationalization

Translations are stored in `src/i18n/de.json` and `src/i18n/en.json` and use semantic keys such as `openSettings`, `settingsDialog`, or `textSize`. `src/i18n/index.ts` provides the translation function; if a key is missing in English, the German text is used as a fallback. By default, the widget detects the browser language automatically (`language: "auto"`) and falls back to German for unknown languages. The dictionaries are embedded in the script at build time; no language files are loaded at runtime.

## Storage and encapsulation

Settings are stored as JSON under the `localStorage` key `a11y-widget-state`. The widget creates a host element with the ID `a11y-widget-root` at the end of `<body>` and renders its interface in an open shadow root. This keeps the widget's markup and styles separate from the page. Global adjustments such as font size or filters are applied to the page via CSS classes without modifying the widget host.

## Project structure

```text
.
├── build.mjs, build-options.mjs, watch.mjs   # esbuild build and watch mode
├── test-server.js                            # local proxy test server
├── package.json, tsconfig.json               # scripts and TypeScript configuration
├── src/
│   ├── index.ts                              # bundle entry point
│   ├── core/                                 # config.ts, events.ts, language.ts, state.ts, storage.ts
│   ├── features/                             # bionic-reading.ts, contrast.ts, dynamic-content.ts,
│   │                                         # focus-mode.ts, motion-reduction.ts, page-outline.ts,
│   │                                         # pomodoro.ts, reading-magnifier.ts, reading-progress.ts,
│   │                                         # reading-ruler.ts, reading-time.ts, text-adjustments.ts,
│   │                                         # text-to-speech.ts
│   ├── i18n/                                 # de.json, en.json, index.ts
│   ├── presets/                              # accessibility.ts
│   ├── styles/                               # fonts.ts, global.ts, widget.ts
│   ├── types/                                # config.ts, features.ts, i18n.ts, index.ts, state.ts
│   └── ui/                                   # controls.ts, panel.ts, tabs.ts, theme.ts, widget.ts
├── dist/                                     # build output: accessibility-widget.js, accessibility-widget.min.js
└── .github/workflows/                        # build.yml, sync-extension.yml
```

## Continuous Integration

`.github/workflows/build.yml` checks types, build, and tests on pushes and pull requests. `.github/workflows/sync-extension.yml` builds the minified bundle and transfers it to the browser extension.

## License

[MIT](LICENSE)
