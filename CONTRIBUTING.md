# Contributing

Thank you for your interest in improving Accessibility Widget by Projekt Ansichtssache. Contributions to the widget, browser extension, documentation, and translations are welcome.

## Before you start

- For bugs, questions, or feature ideas, check the [issue tracker](https://github.com/Projekt-Ansichtssache/accessibility-widget/issues) and open an issue if one does not already cover the topic.
- For larger changes, discuss the approach in an issue before starting work.
- Keep changes focused, and avoid committing generated build output.

## Set up the project

The development toolchain requires Node.js 22.23.4 or newer and npm. Clone the repository, install dependencies, and run the development watcher:

```sh
npm install
npm run dev
```

The watcher rebuilds the widget bundles and extension packages as source files change. See the [README](README.md) for an overview of the project and its architecture.

## Make and verify your changes

Before opening a pull request, run the typecheck and test suite:

```sh
npm run typecheck
npm test
```

`npm test` builds the widget and runs the tests in `tests/`. You can also run `npm run build` to generate the browser bundles and Chrome and Firefox extension archives.

For browser extension changes, load the extension in the target browser and verify the affected popup, settings, and injection behavior. Instructions are in [extension/README.md](extension/README.md).

Keep generated files such as `dist/` and `extension/vendor/accessibility-widget.js` out of source changes; the build recreates them.

## Code and documentation

- Follow the patterns and naming used by the surrounding code.
- Add or update focused tests when changing behavior.
- Preserve the widget's accessibility purpose: consider keyboard use, assistive technologies, motion preferences, and readable contrast when changing user-facing behavior.
- Update relevant documentation when behavior or setup instructions change.

## Translations

Widget translations live in `src/i18n/` as locale JSON files. The `en-US.json` dictionary is the source and fallback. Keep translation keys and placeholders intact. After changing locale files, run:

```sh
npm run i18n:generate
```

This regenerates the locale registry. The extension's browser-message translations are maintained separately in `extension/_locales/`.

## Open a pull request

Open a pull request against the repository and include:

- A concise summary of the change and its motivation.
- Any relevant issue link.
- The verification steps you ran and their results.
- Screenshots or a short recording for user-facing visual changes, when useful.

Please mention any checks you could not run.
