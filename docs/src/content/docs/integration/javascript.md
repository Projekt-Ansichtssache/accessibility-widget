---
title: 'JavaScript integration'
---

The npm package can be imported from a browser entry point when you use a JavaScript bundler:

```js
import "@projekt-ansichtssache/accessibility-widget";
```

This import is a side effect: it evaluates the standalone bundle, which creates the widget. The package does not expose an initializer, a class, or a programmatic settings API. Do not import it more than once deliberately.

If the bundle is loaded dynamically after the page is already interactive, it initializes immediately. With a script element, the equivalent is:

```js
const script = document.createElement("script");
script.src = "/assets/accessibility-widget.min.js";
script.defer = true;
document.head.append(script);
```

For dynamic script injection, attach `load` and `error` listeners if your application needs to report loading status. Script insertion does not provide widget lifecycle controls or a destroy method.

In server-rendered applications, only evaluate the import in browser-side code. The bundle accesses `document` at module evaluation time. Framework-specific lifecycle patterns are shown in [Framework integration](/integration/frameworks/).
