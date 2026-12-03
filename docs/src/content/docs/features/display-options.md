---
title: "Display options"
---

Visitors can adjust several visual properties of the current website from the widget panel. The widget applies page-level styles while keeping its own interface isolated in a Shadow DOM.

Available options in the current source include:

- **Text:** text size, line height, letter spacing, word spacing, alignment, reading font, and a constrained line width.
- **Contrast and color:** normal, dark, light, or high contrast; normal, soft, sepia, dark, cream, and light-blue color themes; grayscale and reduced saturation.
- **Emphasis:** highlight links or headings.
- **Theme:** choose light or dark widget appearance, or follow the system appearance.

The widget's controls expose the valid choices. There is no public JavaScript configuration API for setting defaults. With the standard bundle, optional font choices contact external providers; the self-hosted-font and embedded-font builds avoid those requests. See [Widget privacy notes for site operators](/legal/widget-privacy/).

Effects depend on the page's styles and browser capabilities. The widget cannot guarantee a particular contrast ratio or fix inaccessible page content. Verify the result on your own site and keep the original content usable.
