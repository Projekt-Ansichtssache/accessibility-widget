---
title: "TYPO3"
---

Host the widget and its optional reading fonts with the TYPO3 site. Use the self-hosted-font bundle so the widget does not request JavaScript from jsDelivr or fonts from external providers.

## 1. Upload the bundle

Download the latest release and upload the complete `self-hosted/` directory either to a public `fileadmin` location or to the public resources of your site package. For example:

```text
fileadmin/accessibility-widget/self-hosted/accessibility-widget.min.js
fileadmin/accessibility-widget/self-hosted/fonts/...
fileadmin/accessibility-widget/self-hosted/THIRD-PARTY-NOTICES.txt
```

Preserve the `fonts/` directory and all nine WOFF2 files. The script resolves selected fonts relative to its own URL.

## 2. Prefer `page.includeJSFooter`

Add the bundle once in the active site package's TypoScript setup:

```typoscript
page.includeJSFooter {
  accessibilityWidget = fileadmin/accessibility-widget/self-hosted/accessibility-widget.min.js
  accessibilityWidget.defer = 1
}
```

`includeJSFooter` places the script near the end of the page and lets TYPO3 handle the resource as a JavaScript asset. The `defer` attribute is supported by TYPO3's TypoScript JavaScript includes. See the [PAGE TypoScript reference](https://docs.typo3.org/m/typo3/reference-typoscript/main/en-us/TopLevelObjects/Page/Index.html).

### Alternative: `page.headerData`

If the site package requires explicit markup in the document head, use `headerData` and retain `defer`:

```typoscript
page.headerData {
  700 = TEXT
  700.value (
    <script src="/fileadmin/accessibility-widget/self-hosted/accessibility-widget.min.js" defer></script>
  )
}
```

TYPO3 recommends `includeJS`/`includeJSFooter` for JavaScript resources. `headerData` inserts raw HTML and does not provide the same resource handling; see the [headerData reference](https://docs.typo3.org/m/typo3/reference-typoscript/main/en-us/TopLevelObjects/Page/Index.html#headerdata-array). Use only one method so the widget is not included twice.

## Language and site variants

German (`de-DE`) and Dutch (`nl-NL`) translations are embedded in the bundle. Automatic mode follows the visitor's browser language, and the widget's language control lets visitors choose either locale. The widget does not derive its language from TYPO3's page language automatically. A visitor's choice is stored separately by browser origin, so the `.de` and `.nl` sites keep independent preferences.

## TYPO3 cache and deployment

Keep the include key (`accessibilityWidget`) stable and configure it in the active site package, not in page content. After first adding the TypoScript, clear TYPO3's frontend/page cache so the rendered pages include the script. When updating the bundle, deploy the JavaScript and the matching `fonts/` files together, then clear TYPO3 and any reverse-proxy/CDN cache. For long-lived browser caching, use a versioned directory (for example `accessibility-widget/2.0.0/`) and update the TypoScript path in the same deployment.

## Check the deployment

Inspect the browser's Network panel. The script and any selected font files should load from the TYPO3 site's own origin. There should be no widget request to jsDelivr, Google Fonts, gstatic, or raw GitHub. Also test a German page and a Dutch page with the language selected in the widget.
