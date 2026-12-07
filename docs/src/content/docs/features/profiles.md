---
title: "Accessibility profiles"
---

Profiles apply a group of widget settings at once. They are starting points that visitors can adjust afterward, not medical assessments or guarantees that a page will work for every person.

The interface lists six profile labels. The current source defines settings presets for four of them:

- **Vision:** visual adjustments such as contrast, text sizing, and emphasis for links and headings.
- **Dyslexia:** typography and spacing adjustments intended to make text easier to follow.
- **ADHD:** focus and reading aids with reduced visual distractions.
- **Cognitive:** typography, line width, reduced motion, and calmer timer notices.

The interface also lists **Motor skills** and **Epilepsy**. These profiles apply current CSS-based behaviors even though the source does not define profile-specific settings presets for them:

- **Motor skills:** enlarges interactive targets and strengthens focus indicators.
- **Epilepsy:** suppresses page animations and transitions and pauses autoplaying videos.

Larger page controls can also be enabled separately in the Simple view without selecting the Motor skills profile. The Simple view also offers an optional keyboard-access enhancement for clearly marked custom controls (`onclick`, `role="button"`, or `role="link"`) that do not already have a `tabindex`. It adds keyboard activation to those controls, but cannot detect or repair every custom widget on a site.

The available presets and their settings can change between releases. Visitors can adjust individual settings in the widget. Profile names and descriptions are localized; see [Preferences and language](/features/preferences-and-language/).

Profiles only modify presentation and behavior that the script can reach on the current page. They do not replace semantic HTML, keyboard support, captions, text alternatives, or accessibility testing. See [what the widget does not do](/getting-started/introduction/#what-it-can-and-cannot-do).
