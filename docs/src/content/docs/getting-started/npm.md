---
title: "Install with npm"
---

The public package is `@projekt-ansichtssache/accessibility-widget` and includes the standard browser bundles plus two font-loading alternatives.

Install the published version:

```sh
npm install @projekt-ansichtssache/accessibility-widget
```

Import it once from the browser entry point used by your application:

```js
import "@projekt-ansichtssache/accessibility-widget";
```

The package entry is a side-effect browser IIFE. Importing it loads the widget and initializes it immediately if the document is ready, or at `DOMContentLoaded` otherwise. It exports no functions or framework components. Its package metadata points `main` and `browser` to the readable bundle and `jsdelivr` and `unpkg` to the minified bundle.

The npm version is distinct from the private repository package version. Check [jsDelivr installation](/getting-started/jsdelivr/) for release versioning and updates.

## Bundlers and server rendering

Import the package from code that is included in the client-side bundle. It accesses `document` during module evaluation, so do not import it from server-only code or a module that is evaluated during server-side rendering. If your framework has server rendering, defer the import to a browser-only lifecycle hook; see [framework integration](/integration/frameworks/).

There is no required stylesheet or runtime dependency. The widget injects its UI styles. Your Content Security Policy must allow the bundle, and strict style restrictions can affect dynamically inserted styles. The default package build requests optional fonts from external providers when selected. The package also includes self-hosted-font and embedded-font variants; details are in [Self-hosting](/getting-started/self-hosting/) and [Widget privacy notes for site operators](/legal/widget-privacy/).
