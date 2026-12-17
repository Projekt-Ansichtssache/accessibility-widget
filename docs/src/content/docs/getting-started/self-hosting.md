---
title: "Self-hosting"
---

Self-hosting serves the widget from your own infrastructure. Download the ready-to-use files from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest); no build step or npm installation is required. First compare the [three bundle variants](/getting-started/bundle-variants/) and select the font behavior that fits your site.

## Option 1: Standard bundle

Copy `accessibility-widget.min.js` to a directory served by your website. It has no accompanying files; optional reading fonts are requested from external font providers only if selected.

```html
<script src="/assets/accessibility-widget.min.js" defer></script>
```

## Option 2: Embedded-font bundle

Copy `accessibility-widget.embedded-fonts.min.js` to your public assets. Its optional fonts are included in the script, so there are no separate font files or font-provider requests. The script download is larger.

```html
<script src="/assets/accessibility-widget.embedded-fonts.min.js" defer></script>
```

## Option 3: Self-hosted-font bundle

Copy the entire `self-hosted/` directory from the release. It contains the script, `fonts/` files, and third-party license notices. Preserve the directory structure and deploy all of it:

```text
/assets/self-hosted/accessibility-widget.min.js
/assets/self-hosted/fonts/...
```

```html
<script src="/assets/self-hosted/accessibility-widget.min.js" defer></script>
```

This variant serves the widget script and all optional reading fonts from your own site. It makes no requests to jsDelivr or external font providers when used with a same-origin path. Keep the complete directory structure, including all files under `fonts/` and `THIRD-PARTY-NOTICES.txt`.

For CMS-specific instructions, see [Joomla](/getting-started/joomla/) and [TYPO3](/getting-started/typo3/). The [WordPress integration](https://github.com/Projekt-Ansichtssache/accessibility-widget/tree/main/integrations/wordpress) also uses the locally bundled variant by default.

Serve the selected script over HTTPS with a JavaScript content type. Add the script and, for option 3, its font files to your normal deployment and cache invalidation process. Do not include more than one variant on a page.

## Other ways to obtain the bundle

To build from the current source checkout, use Node.js 22.23.4 or newer:

```sh
npm ci
npm run build
```

Copy `dist/accessibility-widget.min.js`, `dist/accessibility-widget.embedded-fonts.min.js`, or the complete `dist/self-hosted/` directory. The build output is generated and is not committed to the repository.

## Updating

To update the hosted bundle, download the desired file from the [latest GitHub release](https://github.com/Projekt-Ansichtssache/accessibility-widget/releases/latest) and replace it as part of a deployment. When using long-lived caching, use a versioned filename or update your cache policy so browsers do not keep an older bundle indefinitely.
