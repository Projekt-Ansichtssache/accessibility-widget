---
title: 'HTML integration'
---

The widget is a standalone browser script. Include it once per page, preferably with `defer` in `<head>`:

```html
<head>
  <!-- Other document metadata and styles -->
  <script
    src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
    defer
  ></script>
</head>
```

This uses the minified bundle from the current published release. To serve the bundle yourself, copy it to your public assets and use your own URL:

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

The widget waits for `DOMContentLoaded` if the document is still loading and initializes immediately if it has already fired. You do not need to add a mount element, call an initializer, or include separate CSS. The widget creates its own host element and renders the panel in Shadow DOM.

[Open the widget preview](/preview/index.html) to try it on a sample HTML page.

The `@latest` alias follows new releases automatically; replace it with a specific version if you prefer to control upgrades. See [Quick Start](/getting-started/quick-start/) and [Self-hosting](/getting-started/self-hosting/).
