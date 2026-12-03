# Add Accessibility Widget by Projekt Ansichtssache to a Website

Accessibility Widget by Projekt Ansichtssache is a standalone script that adds a control panel to a website. It initializes itself when loaded and keeps each visitor's widget settings in that browser's `localStorage` for the current site.

## Package availability

The public package is `@projekt-ansichtssache/accessibility-widget`; its published archive contains three browser bundle variants. The repository's development package metadata is separate from the public package. The release workflow assigns the published package version from the GitHub Release tag.

## jsDelivr CDN

Add the script near the end of `<body>` or in `<head>` with `defer`. The `@latest` alias follows the current published release automatically. Replace `latest` with a specific release version if you prefer to control upgrades.

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
  defer
></script>
```

This standard bundle requests optional reading fonts from Google Fonts or GitHub only if a visitor selects one. To avoid those provider requests with a single script, use the embedded-font bundle described below.

## Self-hosting

Download the selected files from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest) and copy them to a directory served by your website. No build is required.

For the standard bundle, copy `accessibility-widget.min.js`:

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

Alternatively, pick one of these font-delivery variants:

- `accessibility-widget.embedded-fonts.min.js` includes all optional font data in the JavaScript file. It needs no companion files and makes no requests to font providers, but the script download is larger.
- `self-hosted/accessibility-widget.min.js` loads separate font files from the same location as the script. Copy the complete `self-hosted/` directory, including `fonts/` and `THIRD-PARTY-NOTICES.txt`, and preserve its layout.

Serve the selected script over HTTPS with a JavaScript MIME type, and include it and any companion files in your normal deployment and cache-invalidation process. Include only one variant on a page.

## npm installation

After confirming that the package is published and available to your npm client, install it:

```sh
npm install @projekt-ansichtssache/accessibility-widget
```

Import the package once from your application's browser entry point:

```js
import "@projekt-ansichtssache/accessibility-widget";
```

This uses the standard bundle. To include the fonts in the JavaScript file instead, import the embedded-font bundle explicitly:

```js
import "@projekt-ansichtssache/accessibility-widget/accessibility-widget.embedded-fonts.min.js";
```

The package entry is a browser IIFE with a side effect: importing it loads the widget, which initializes on `DOMContentLoaded` when necessary. It does not expose an ES module API, initializer, or framework-specific adapter. In a frontend build, import it from code that is included in the client-side bundle, not server-only code. The published package metadata points `main` and `browser` to the readable bundle and `jsdelivr`/`unpkg` to the minified bundle.

## Bundles

- `accessibility-widget.js` is the readable, unminified bundle, useful when inspecting behavior.
- `accessibility-widget.min.js` is the minified bundle intended for production delivery.

The npm package contains the standard and embedded-font browser IIFEs. The self-hosted-font variant, which includes a `fonts/` directory, is distributed through GitHub Releases instead of npm. The variants are generated into `dist/` by `npm run build`; generated files are not committed to the repository. Font binaries and their OFL licenses are vendored in `src/assets/fonts/`, so the build does not download them.

## Browser compatibility

The widget expects a modern browser with DOM APIs, `localStorage`, and `matchMedia`. It feature-detects some APIs and uses fallbacks where implemented. Speech output requires `speechSynthesis` and `SpeechSynthesisUtterance`; timer sounds use `AudioContext` (or WebKit's prefixed form); sentence highlighting uses the CSS Custom Highlight API. These optional features may be unavailable in some browsers. The project does not publish a tested browser/version compatibility matrix, so test the features you depend on in your supported browsers.

The widget applies page-level visual changes and creates its control panel in Shadow DOM. As with other scripts running on your page, your site's Content Security Policy must allow the script's source. The standard build may also require external font origins; the embedded-font bundle uses data URLs. The GitHub-release self-hosted-font bundle uses same-origin font files. See the [privacy notes for site operators](https://projekt-ansichtssache.github.io/legal/widget-privacy/) for details.

## Configuration

There is no public JavaScript configuration API. The package does not export an `init()` function or accept options on the script tag. Visitors configure the available features in the widget UI. The selected settings are stored under the `a11y-widget-state` key in that site's `localStorage`.

## Troubleshooting

- **The control does not appear:** check the browser console and network panel for a failed script request, verify the script URL and CSP, and confirm the script is included on the page.
- **The npm import has no effect:** ensure the package is installed and imported from the browser entry point that your build actually loads. This package is a side-effect bundle and does not provide a callable initializer.
- **Settings do not persist:** check whether browser storage is disabled or restricted. The widget uses `localStorage` and handles storage errors, but cannot persist settings when the browser blocks it.
- **Speech, sound, or sentence highlighting is missing:** verify support for the relevant browser API. These are optional features and browser support can differ.
- **A selected font does not load:** check network access and Content Security Policy for the selected build's font source. The widget does not need these optional fonts to start.

## Further information

- [Source repository](https://github.com/Projekt-Ansichtssache/accessibility-widget)
- [Issue tracker](https://github.com/Projekt-Ansichtssache/accessibility-widget/issues)

See the [project documentation](https://projekt-ansichtssache.github.io/) for installation guides and feature details.

## License

Code is distributed under the [MIT License](https://github.com/Projekt-Ansichtssache/accessibility-widget/blob/main/LICENSE-CODE). Other project materials are licensed under the [Creative Commons Attribution 4.0 International License](https://github.com/Projekt-Ansichtssache/accessibility-widget/blob/main/LICENSE).
