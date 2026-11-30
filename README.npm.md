# Ansichtssache – Accessibility Widget

A standalone accessibility widget for websites.

The widget adds an accessible control panel to your website and provides tools to improve readability, visual accessibility and navigation.

## Installation via CDN

The easiest way to use the widget is through jsDelivr.

Add the following script tag to your website:

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@1.0.0/accessibility-widget.min.js"
  defer
></script>
```

Replace `1.0.0` with the version you want to use.

**Always pin a specific version in production.** This prevents unexpected changes when new releases are published.

## Installation via npm

Install the package:

```bash
npm install @projekt-ansichtssache/accessibility-widget
```

Import it in your frontend entry point:

```javascript
import "@projekt-ansichtssache/accessibility-widget";
```

The widget initializes automatically when the document is ready.

## Available files

The package contains two standalone JavaScript bundles:

| File                          | Description                 |
| ----------------------------- | --------------------------- |
| `accessibility-widget.js`     | Readable, unminified bundle |
| `accessibility-widget.min.js` | Minified production bundle  |

Both files are self-contained and do not require additional runtime dependencies.

## Browser compatibility

Some features depend on browser APIs, including:

- Web Speech API
- Web Audio API
- MutationObserver
- CSS Custom Highlight API
- localStorage

Feature availability may vary depending on the browser.

## Source code

The source code, development instructions and issue tracker are available on GitHub:

https://github.com/Projekt-Ansichtssache/accessibility-widget

## License

MIT
