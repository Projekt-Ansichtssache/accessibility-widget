---
title: "Quick Start"
---

Add the published minified bundle to an HTML page. The `@latest` alias follows the current published release:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My website</title>
    <script
      src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
      defer
    ></script>
  </head>
  <body>
    <main>
      <h1>My website</h1>
      <p>The widget adds its own control button when the page loads.</p>
    </main>
  </body>
</html>
```

The `defer` attribute allows the browser to download the script while parsing HTML and run it after parsing. The widget initializes automatically; no additional initialization call is needed. You can also put the script near the end of `<body>`.

[Try the widget preview](/preview/index.html) to see it running on a sample page.

The `@latest` alias updates automatically as new releases are published. To manage upgrades yourself, replace `latest` in the URL with a specific release version. The package includes both readable and minified bundles. If you prefer to serve the file from your own domain, follow [Self-hosting](/getting-started/self-hosting/).

This example adds visitor controls. It does not replace accessible site content or testing; see [what the widget can and cannot do](/getting-started/introduction/#what-it-can-and-cannot-do).
