---
title: "Joomla"
---

Serve the widget and its optional reading fonts from your Joomla site. This guide uses the self-hosted-font bundle, so it does not need jsDelivr or an external font provider.

## 1. Upload the bundle

Download the latest release and copy the **complete** `self-hosted/` directory to a public path on the site, for example:

```text
/media/accessibility-widget/self-hosted/accessibility-widget.min.js
/media/accessibility-widget/self-hosted/fonts/...
/media/accessibility-widget/self-hosted/THIRD-PARTY-NOTICES.txt
```

Use your deployment process, SFTP, or the hosting file manager to upload the files. Preserve the `fonts/` subdirectory and all nine WOFF2 files; the widget requests the selected font files relative to the script URL.

## 2. Add the script to the template

The most reliable placement is in the active site template, immediately before `</body>` in its frontend layout:

```html
<script
  src="/media/accessibility-widget/self-hosted/accessibility-widget.min.js"
  defer
></script>
```

Use a root-relative URL so it works on nested Joomla pages. Add the script only once and do not also load a jsDelivr copy.

## Alternative: Custom HTML module

Create a **Custom** module, assign it to the required menu items, and place it in a template position rendered on those pages. In the editor's code/source mode, add only the script element shown above. If the editor removes script tags, configure Joomla's text filtering for the trusted administrator account or use the template method instead; do not broaden script permissions for untrusted users.

To keep Joomla's content plugins, including **Content – Email Cloaking**, from rewriting the module markup, set **Prepare Content** to **No** for this script-only module. Do not disable email cloaking site-wide. The widget does not add email addresses or mail links. Joomla's email cloaking is a separate content feature; see the [Joomla email-cloaking guide](https://docs.joomla.org/How_to_cloak_email_addresses).

## Language

The widget includes German (`de-DE`) and Dutch (`nl-NL`) translations. In automatic mode it follows the visitor's browser language; visitors can choose German or Dutch in the widget's language control. Their choice is stored in that site's browser storage. The widget does not force its language from Joomla's page language attribute.

## Check the deployment

Open a page with the widget and inspect the browser's Network panel. The script should load from `/media/accessibility-widget/...`; when a reading font is selected, its WOFF2 requests should use the same path. No request should go to jsDelivr, Google Fonts, gstatic, or raw GitHub. Test a page containing a Joomla-cloaked email address as well as one with the module enabled.
