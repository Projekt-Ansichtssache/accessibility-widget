# Browser Extension Development

The Accessibility Widget by Projekt Ansichtssache browser extension makes the project's website widget available on HTTP and HTTPS pages without requiring each site owner to install it. It injects the same standalone widget built from the root TypeScript sources. The extension is packaged for Chrome and Firefox; it uses Manifest V3 and browser APIs exposed as `browser` or `chrome`.

## Features

- Enable or disable widget injection globally.
- Keep a per-domain blacklist. The popup toggles the active site's blacklist state; the settings page lists blocked domains and removes entries to allow them again. There is no separate allow-list store.
- Use a popup for the current site and global state, plus an options page for the global switch and blocked-domain list.
- Localize the popup and options page in German and English using the browser's UI language.
- Inject the widget locally from the extension package; no remote JavaScript is loaded.

## Architecture

- `manifest.json` declares Manifest V3, `scripting` and `storage` permissions, and HTTP/HTTPS host permissions. The build removes the legacy `background.scripts` field from the Chrome archive; Firefox retains both the `background.scripts` and service-worker declarations.
- `background/service-worker.js` handles tab updates, checks global/domain settings, and injects the vendor bundle into the top frame of completed HTTP or HTTPS tabs. It avoids reinjection when the widget root already exists.
- `content/content-script.js` is present as a content-script entry point, but is not declared in the manifest; injection is performed by the background script.
- `popup/` contains the current-tab controls and links to settings. `options/` contains the global switch and blocked-domain management page.
- `vendor/accessibility-widget.js` contains the synchronized readable widget bundle.
- `_locales/de/` and `_locales/en/` contain browser UI messages; these are separate from the widget's `src/i18n/` dictionaries.

## Local development

Install dependencies and build the extension files:

```sh
npm install
npm run build
```

In Chrome, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the repository's `extension/` directory. In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `extension/manifest.json`.

To test changes, reload the unpacked/temporary extension in the browser. Check the popup on an HTTP or HTTPS page, toggle the global switch and current-domain block state, inspect the options page, and verify injection after reloading a page. Browser internal pages and other non-HTTP(S) URLs are not supported. The manifest requests access to all HTTP and HTTPS hosts so the extension can inject on those pages.

## Build and synchronization

The root `npm run build` first creates `dist/accessibility-widget.js` and `dist/accessibility-widget.min.js`, then synchronizes the readable bundle to `extension/vendor/accessibility-widget.js`. It creates `dist/accessibility-widget-chrome.zip` and `dist/accessibility-widget-firefox.zip`. The archive builder adjusts the manifest for Chrome by removing `background.scripts`; it can receive an extension version as an argument when run directly (`node scripts/package-extension.mjs 1.2.3`).

`npm run dev` watches source and translation files, rebuilding the bundles and refreshing the vendor copy and archives. The `dist/` directory and `extension/vendor/accessibility-widget.js` are generated and ignored by Git. The other extension files are source and should be committed normally.

## Development notes

- **Do not edit `vendor/accessibility-widget.js` manually.** Edit the TypeScript under `src/` and rebuild to synchronize it.
- Extension settings are stored in `browser.storage.local` / `chrome.storage.local`. Existing `disabledDomains` values are read as a migration fallback for the current `blacklistedDomains` key.
- Changing the global or domain state reloads matching tabs so injection state takes effect. Injection is limited to the main frame and runs after a tab reports a completed load.
- Browser UI strings must be kept in sync in both locale folders. Widget translations are maintained separately under `src/i18n/`.

## License

The extension's code is distributed under the [MIT License](../LICENSE-CODE). Other project materials are licensed under the [Creative Commons Attribution 4.0 International License](../LICENSE).
