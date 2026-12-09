---
title: "Focus, motion, and speech"
---

The widget offers settings that can reduce some distractions or help visitors focus:

- **Reduce distractions:** reduces page animation and movement, and pauses autoplay videos. A separate option uses page-element heuristics to hide selected banners, dialogs, and sidebars. These options cannot detect or prevent every distraction, such as all audio, pop-ups, timeouts, or automatic refreshes; heuristic matches may also hide content visitors need.
- **Focus mode:** highlights the active reading region.
- **Reduced motion:** reduces or removes animation in page content. It is activated by the Epilepsy profile or the operating system's `prefers-reduced-motion` setting, and can also be activated by the distraction-reduction setting.
- **Calm notifications:** changes how certain widget status notifications are presented.
- **Pomodoro timer:** includes configurable focus and break durations in minutes and seconds, with an optional sound.

## Text-to-speech

The widget reads selected text, or the currently tracked paragraph when there is no selection. Paragraph reading requires paragraph highlighting to have identified a current paragraph. If neither source is available, the widget reports that there is no readable text; it does not read the whole page automatically. Speech rate and the installed offline voice can be selected. Automatic mode prefers an available local voice that matches the text language. The widget does not use remote voices or send text to a speech provider. If no matching offline voice is installed, spoken output is unavailable until one is installed through the browser or operating system.

Sentence highlighting during speech is a separate option and depends on CSS Custom Highlight support. Timer sounds use the Web Audio API (`AudioContext`, with a WebKit-prefixed fallback in the source).

These are optional browser features; availability and behavior vary by browser and device. The widget does not ship speech voices.
