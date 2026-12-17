---
title: "Widget privacy notes for site operators"
---

These technical privacy notes describe the widget's behavior for website operators integrating it into their own sites. They are separate from the [privacy policy for this documentation site](/legal/privacy/) and do not replace the operator's own privacy notice.

## Preferences stored in the browser

The widget saves its settings as JSON in the page's `localStorage` under the single key `a11y-widget-state`. The JSON contains the persisted widget state: language and theme, profile, display and reading preferences, motion/focus options, timer settings, and widget behavior and position. It does not create separate keys or use `sessionStorage` or cookies. Browser origin rules scope the entry to the current origin (scheme, host, and port), not to an individual page path. A subdomain has a separate local storage area.

The widget sets no expiration time. The entry remains until the browser or visitor clears that origin's site data. The widget's “reset everything” action resets the settings to defaults while preserving the selected language and simple-view preference, then writes that reset state back to the same key; it does not remove the key. The widget catches storage read and write errors; if storage is unavailable, preferences may not persist.

## Network requests

The inspected widget code does not send widget settings to a project server or analytics endpoint. The script itself is served from the location you choose (for example, jsDelivr or your own server). The default bundle requests the required stylesheet or font file from its configured provider only if a visitor selects an optional reading font:

- Atkinson Hyperlegible and Lexend stylesheets: `fonts.googleapis.com`; font files: `fonts.gstatic.com`.
- OpenDyslexic font files: `raw.githubusercontent.com`.

Those requests are made by the browser and can disclose ordinary connection data to the font host, such as the visitor's IP address and request metadata. The widget's default system font does not need these optional font downloads.

Two alternative builds avoid those font-provider requests:

- The self-hosted-font build loads the selected WOFF2 files from the same directory as the widget script. Deploy the complete `self-hosted/` directory, including its `fonts/` subdirectory.
- The embedded-font build includes all optional font data in one JavaScript file. It makes no separate font requests, but the script download is larger even when a visitor keeps the system font.

Both alternatives use font files and license notices included with the project. They do not download fonts during the build.

Speech uses only browser-provided voices marked as local/offline, and visitors can select an installed local voice. The widget does not use remote speech voices or send text to a speech service. If no matching local voice is available, speech does not start. The timer sound uses Web Audio. Browser and operating-system behavior for these APIs is outside the widget's control.

## Deployment considerations

When you load a script from a CDN, the browser requests the file from that CDN. The default bundle's optional font requests go to their configured providers when selected. The self-hosted-font variant requests fonts from the widget's directory; the embedded-font variant uses data URLs. A strict Content Security Policy may need to permit the script, injected styles, and the relevant font source (`self` or `data:`). Review the policy against your own security requirements rather than broadly relaxing it.

This page is a technical description of the widget implementation, not a complete legal assessment. See [Troubleshooting](/troubleshooting/common-issues/) for CSP and loading checks.
