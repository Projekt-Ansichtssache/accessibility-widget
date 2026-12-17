---
title: "Accessibility profiles"
---

Profiles apply a group of widget settings at once. They are starting points that visitors can adjust afterward, not medical assessments or guarantees that a page will work for every person.

The interface lists six profile labels, and each has a settings preset:

- **Visual comfort / older adults:** larger text, more line spacing, stronger focus indicators, spacing around interactive targets, larger page controls, and visual adjustments such as contrast and link emphasis.
- **Reading support / dyslexia:** typography and spacing adjustments intended to make text easier to follow. The reading ruler remains optional and is not enabled by this preset.
- **ADHD · focus & orientation:** focus mode and reduced distractions; the reading ruler itself remains an independent setting.
- **Cognitive:** typography, line width, reduced motion, and calmer timer notices.
- **Motor skills:** enlarges all clickable controls, including inline links and script-driven clickable elements, adds spacing and stronger focus indicators.

The interface also lists **Motion & sensory reduction**. Its preset reduces CSS motion, pauses autoplaying videos, hides selected distractions, reduces color saturation, and enables calmer timer notices. It cannot detect or stop all moving content and does not provide medical protection.

The Motor skills profile includes controls for a large cursor, stronger focus ring, spacing around interactive targets, double-click protection, and dwell click. Its preset enables larger page targets, target spacing, the stronger focus ring, double-click protection, and reduced distractions; the large cursor and dwell click remain optional. Double-click protection opens links after a confirming second click within 1200 ms. Dwell click activates supported controls when a mouse or pen pointer stays over them for the configured interval (500–3000 ms, 1200 ms by default). Detection is limited to semantic controls and selected elements whose computed cursor is `pointer`; controls hidden in shadow roots, cross-origin frames, or script listeners without a visible pointer cursor cannot be identified this way.

Larger page controls can be enabled separately in the Simple view without selecting the Motor skills profile. The widget can be positioned in any corner, and closing it on an outside click can be turned off. `Alt+A` opens or closes the widget; `Alt+R` toggles the reading ruler. The Simple view also offers an optional keyboard-access enhancement for clearly marked custom controls (`onclick`, `role="button"`, or `role="link"`) that do not already have a `tabindex`. It adds keyboard activation to those controls, but cannot detect or repair every custom widget on a site.

The available presets and their settings can change between releases. Visitors can adjust individual settings in the widget. A manual setting change keeps the selected values but clears the active profile, so the state represents a custom combination; resetting restores the defaults. Profile names and descriptions are localized; see [Preferences and language](/features/preferences-and-language/).

Profiles only modify presentation and behavior that the script can reach on the current page. They do not replace semantic HTML, keyboard support, captions, text alternatives, or accessibility testing. See [what the widget does not do](/getting-started/introduction/#what-it-can-and-cannot-do).
