---
title: "Preferences and language"
---

Widget choices are saved in the browser's `localStorage` under `a11y-widget-state` and restored when the widget is loaded again on the same origin. Browser storage is isolated by origin, so preferences are not shared across different domains. Clearing site data or using a private browsing session can remove or limit saved preferences.

Visitors can reset widget preferences from the interface. Storage errors are caught by the widget, but the settings cannot persist if the browser blocks storage.

## Language

The widget starts in German. Visitors can choose an available translation or select `auto` to follow the browser language. The current source dictionaries include English (US), German (Germany), Spanish (Spain), French (France), and Dutch (Netherlands). Missing translation strings and unknown language values fall back to English.

The language picker uses the browser's `Intl.DisplayNames` when available and has fallback names for locales. Speech output language follows the effective widget language where supported by the browser's available voices.

The project coordinates translations on [Crowdin](https://de.crowdin.com/project/accessibility-widget-projekt-ansichtssache). Extension-interface translations are maintained separately from the website widget dictionaries.
