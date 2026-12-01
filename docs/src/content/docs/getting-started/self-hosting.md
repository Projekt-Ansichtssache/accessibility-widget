---
title: 'Self-hosting'
---

Self-hosting lets you serve the widget bundle from your own infrastructure. Download the ready-to-use bundle from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/releases/latest); no build step or npm installation is required.

## Download from GitHub Releases

On the latest release page, download `accessibility-widget.min.js` for production. The readable `accessibility-widget.js` is also available if you need to inspect or debug the code. Copy the file to a public directory in your website, for example `/assets/accessibility-widget.min.js`.

## Include it on your site

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

Serve the file over HTTPS with a JavaScript content type. Add it to your normal deployment and cache invalidation process. The bundle needs no accompanying runtime files.

## Other ways to obtain the bundle

You can also download the bundle from npm or build it from the repository's TypeScript sources. For a source build, use Node.js 22.23.4 or newer:

To build from the current source checkout, use Node.js 22.23.4 or newer:

```sh
npm ci
npm run build
```

Copy `dist/accessibility-widget.min.js` to your web server. The build output is generated and is not committed to the repository.

## Updating

To update the hosted bundle, download the desired file from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/releases/latest) and replace it as part of a deployment. When using long-lived caching, use a versioned filename or update your cache policy so browsers do not keep an older bundle indefinitely.
