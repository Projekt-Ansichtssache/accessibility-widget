# Add Accessibility Widget by Projekt Ansichtssache to a Website

Accessibility Widget by Projekt Ansichtssache is a standalone script that adds a control panel to a website. It initializes itself when loaded and keeps each visitor's widget settings in that browser's `localStorage` for the current site.

## Package availability

The public package is `@projekt-ansichtssache/accessibility-widget`; its published archive contains the standard browser bundles and two font-loading alternatives. The repository's development package metadata is separate from the public package. The release workflow assigns the published package version from the GitHub Release tag.

## jsDelivr CDN

Add the script near the end of `<body>` or in `<head>` with `defer`. The `@latest` alias follows the current published release automatically. Replace `latest` with a specific release version if you prefer to control upgrades.

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
  defer
></script>
```

## Self-hosting

Download the ready-to-use `accessibility-widget.min.js` from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest) and copy it to a directory served by your website. No npm installation or build is required. If you prefer, you can also build from the repository sources. Reference the hosted file path:

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

Serve the file over HTTPS with a JavaScript MIME type, and include it in your normal deployment and cache-invalidation process. The standard script needs no companion runtime files. If a visitor selects Atkinson or Lexend, stylesheets are fetched from Google Fonts; OpenDyslexic font files are fetched from the project's configured GitHub source.

The package also provides two alternatives that do not request fonts from those providers:

- `self-hosted/accessibility-widget.min.js` with the complete `self-hosted/` directory serves selected fonts from the same location as the script. Keep the included `fonts/` subdirectory and `THIRD-PARTY-NOTICES.txt` in place.
- `accessibility-widget.embedded-fonts.min.js` contains the fonts in the JavaScript file itself. No separate font files are needed, but the script is larger.

## npm installation

After confirming that the package is published and available to your npm client, install it:

```sh
npm install @projekt-ansichtssache/accessibility-widget
```

Import the package once from your application's browser entry point:

```js
import "@projekt-ansichtssache/accessibility-widget";
```

The package entry is a browser IIFE with a side effect: importing it loads the widget, which initializes on `DOMContentLoaded` when necessary. It does not expose an ES module API, initializer, or framework-specific adapter. In a frontend build, import it from code that is included in the client-side bundle, not server-only code. The published package metadata points `main` and `browser` to the readable bundle and `jsdelivr`/`unpkg` to the minified bundle.

## Bundles

- `accessibility-widget.js` is the readable, unminified bundle, useful when inspecting behavior.
- `accessibility-widget.min.js` is the minified bundle intended for production delivery.

The standard and embedded-font bundles are browser IIFEs. The self-hosted-font variant includes a `fonts/` directory. They are generated into `dist/` by `npm run build`; generated files are not committed to the repository. Font binaries and their OFL licenses are vendored in `src/assets/fonts/`, so the build does not download them.

## Browser compatibility

The widget expects a modern browser with DOM APIs, `localStorage`, and `matchMedia`. It feature-detects some APIs and uses fallbacks where implemented. Speech output requires `speechSynthesis` and `SpeechSynthesisUtterance`; timer sounds use `AudioContext` (or WebKit's prefixed form); sentence highlighting uses the CSS Custom Highlight API. These optional features may be unavailable in some browsers. The project does not publish a tested browser/version compatibility matrix, so test the features you depend on in your supported browsers.

The widget applies page-level visual changes and creates its control panel in Shadow DOM. As with other scripts running on your page, your site's Content Security Policy must allow the script's source. The standard build may also require external font origins; the self-hosted-font and embedded-font variants instead need `self` or `data:` font permissions, respectively.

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
