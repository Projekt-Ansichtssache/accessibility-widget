---
title: 'Framework integration'
---

Accessibility Widget by Projekt Ansichtssache is framework-independent JavaScript. It is not published as a React component, Vue plugin, Angular module, or framework-specific adapter. The npm package is a side-effect IIFE that accesses the browser document, so import it only on the client.

Because the package evaluates browser globals at load time and has no framework entry points, the most reliable integration is to add its script tag to the HTML shell your framework serves. This avoids loading it during server rendering and requires no component wrapper.

## React

For React applications using Vite, add the following to the project-root `index.html`:

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
  defer
></script>
```

This is the same for client-rendered React applications using other build tools: add the script to the HTML document served to the browser. For an SSR application, include it in the client document template, not server-evaluated JavaScript.

## Vue

For Vue with Vite, use the project-root `index.html` and the script tag shown above. The widget is independent of Vue's component tree.

## Angular

For Angular, add the script tag shown above to `src/index.html`. This loads it in the browser document without importing browser-only code into server-rendered Angular code.

## Vanilla JavaScript

For a plain HTML site, a script tag is simpler than importing the package:

```html
<script
  src="https://cdn.jsdelivr.net/npm/@projekt-ansichtssache/accessibility-widget@latest/accessibility-widget.min.js"
  defer
></script>
```

See [npm installation](/getting-started/npm/) for package details and [JavaScript integration](/integration/javascript/) for dynamic loading considerations.
