---
title: "Accessibility profiles"
---

Profiles apply a group of widget settings at once. They are starting points that visitors can adjust afterward, not medical assessments or guarantees that a page will work for every person.

The interface lists six profile labels. The current source defines settings presets for five of them:

- **Vision:** visual adjustments such as contrast, text sizing, and emphasis for links and headings.
- **Dyslexia:** typography and spacing adjustments intended to make text easier to follow.
- **ADHD:** focus and reading aids with reduced visual distractions.
- **Cognitive:** typography, line width, reduced motion, and calmer timer notices.
- **Motor skills:** target spacing, a stronger focus ring, reduced distractions, and a more forgiving panel interaction setup.

The interface also lists **Epilepsy**. It applies CSS-based animation and transition reduction and pauses autoplaying videos, without a profile-specific settings preset.

The Motor skills profile includes optional controls for a large cursor, stronger focus ring, spacing around interactive targets, double-click protection, and dwell click. The preset enables target spacing and the stronger focus ring; the other motor controls remain opt-in. Double-click protection blocks a rapid second pointer click on the same control for 500 ms. Dwell click activates supported controls when a mouse or pen pointer stays over them for the configured interval (500–3000 ms, 1200 ms by default).

Larger page controls can be enabled separately in the Simple view without selecting the Motor skills profile. The widget can be positioned in any corner, and closing it on an outside click can be turned off. `Alt+A` opens or closes the widget; `Alt+R` toggles the reading ruler. The Simple view also offers an optional keyboard-access enhancement for clearly marked custom controls (`onclick`, `role="button"`, or `role="link"`) that do not already have a `tabindex`. It adds keyboard activation to those controls, but cannot detect or repair every custom widget on a site.

The available presets and their settings can change between releases. Visitors can adjust individual settings in the widget. Profile names and descriptions are localized; see [Preferences and language](/features/preferences-and-language/).

Profiles only modify presentation and behavior that the script can reach on the current page. They do not replace semantic HTML, keyboard support, captions, text alternatives, or accessibility testing. See [what the widget does not do](/getting-started/introduction/#what-it-can-and-cannot-do).
