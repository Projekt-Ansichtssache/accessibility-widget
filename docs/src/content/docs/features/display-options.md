---
title: "Display options"
---

Visitors can adjust several visual properties of the current website from the widget panel. The widget applies page-level styles while keeping its own interface isolated in a Shadow DOM.

Available options in the current source include:

- **Text:** text size, line height, letter spacing, word spacing, alignment, reading font, and a constrained line width.
- **Contrast and color:** normal, dark, light, or high contrast; normal, soft, sepia, dark, cream, and light-blue color themes; grayscale and reduced saturation. Dark and light contrast keep page backgrounds and images visible while adapting text and link colors to their backgrounds. High contrast also detects overlapping background layers for text outside the viewport. It chooses one text color from the average sampled image color for consistent text over an image; larger image-backed text gets a contrasting edge, while smaller text has no added edge. Cross-origin images may not be readable by the browser and use the CSS background color as a fallback.
- **Emphasis:** highlight links or headings. Link highlight colors adapt to light or dark contrast modes; in high contrast, they switch between dark blue and yellow according to the link background.
- **Theme:** choose light or dark widget appearance, or follow the system appearance.

The widget's controls expose the valid choices. There is no public JavaScript configuration API for setting defaults. With the standard bundle, optional font choices contact external providers; the self-hosted-font and embedded-font builds avoid those requests. See [Widget privacy notes for site operators](/legal/widget-privacy/).

The panel's **Simple view** shows core controls for profiles, text size, line height, contrast, stopping animations, and reading aloud. Other settings are hidden, not removed; choosing **All settings** shows them again. The settings search can still find all settings while Simple view is active.

Effects depend on the page's styles and browser capabilities. The widget cannot guarantee a particular contrast ratio or fix inaccessible page content. Verify the result on your own site and keep the original content usable.
