---
title: "Install with jsDelivr"
---

The published npm package is `@projekt-ansichtssache/accessibility-widget`. It contains both `accessibility-widget.js` and `accessibility-widget.min.js`; the `jsdelivr` package field points to the minified bundle.

Add this script in the page `<head>` with `defer` or near the end of `<body>`:

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
  defer
></script>
```

The widget initializes itself when the document is ready. Do not include the script more than once on the same page.

The `@latest` alias follows the newest published npm release, so the example does not need a documentation edit for each release. If you prefer to control upgrades, replace `latest` with a specific release version after reviewing it.

The repository's root package metadata is private and is used for development, not as the npm package metadata. The public package is assembled separately by the release workflow.

## Bundle choice

- `accessibility-widget.min.js` is the minified bundle for production delivery.
- `accessibility-widget.js` is the readable bundle for inspection or debugging.

Both files are included in the published npm package and are standalone browser IIFEs. This default build fetches optional reading fonts from Google Fonts or GitHub when selected. To avoid those font-provider requests, use the `self-hosted/` directory or `accessibility-widget.embedded-fonts.min.js` from the package or release; see [Self-hosting](/getting-started/self-hosting/) and [Widget privacy notes for site operators](/legal/widget-privacy/).
