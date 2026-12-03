---
title: "Self-hosting"
---

Self-hosting lets you serve the widget bundle from your own infrastructure. Download the ready-to-use bundle from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest); no build step or npm installation is required.

## Choose a font-loading variant

The standard `accessibility-widget.min.js` keeps the current behavior: optional reading fonts are requested from Google Fonts or GitHub when selected. The readable `accessibility-widget.js` is also available for inspection or debugging.

For fonts served from your own site, download and deploy the complete `self-hosted/` directory from the release. It contains the widget script, its `fonts/` subdirectory, and third-party license notices. Keep the directory structure unchanged:

```text
/assets/self-hosted/accessibility-widget.min.js
/assets/self-hosted/fonts/...
```

The script resolves font files relative to its own URL. Include it like this:

```html
<script src="/assets/self-hosted/accessibility-widget.min.js" defer></script>
```

Alternatively, use `accessibility-widget.embedded-fonts.min.js`. It contains the optional font data in the script and needs no accompanying font files. Its download is larger.

## Include it on your site

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

Serve the selected script over HTTPS with a JavaScript content type. Add it, and any accompanying files for the self-hosted-font variant, to your normal deployment and cache invalidation process.

## Other ways to obtain the bundle

To build from the current source checkout, use Node.js 22.23.4 or newer:

```sh
npm ci
npm run build
```

Copy `dist/accessibility-widget.min.js`, the complete `dist/self-hosted/` directory, or `dist/accessibility-widget.embedded-fonts.min.js`, depending on the variant you choose. The build output is generated and is not committed to the repository.

## Updating

To update the hosted bundle, download the desired file from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest) and replace it as part of a deployment. When using long-lived caching, use a versioned filename or update your cache policy so browsers do not keep an older bundle indefinitely.
