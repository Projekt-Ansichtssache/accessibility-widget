---
title: "Focus, motion, and speech"
---

The widget offers settings that reduce distractions or help visitors focus:

- **Reduce distractions:** reduces attention-grabbing content and can hide selected distracting elements.
- **Focus mode:** highlights the active reading region.
- **Reduced motion:** reduces or removes animation in page content. It is activated by the Epilepsy profile or the operating system's `prefers-reduced-motion` setting, and can also be activated by the distraction-reduction setting.
- **Calm notifications:** changes how certain widget status notifications are presented.
- **Pomodoro timer:** includes configurable focus and break durations in minutes and seconds, with an optional sound.

## Text-to-speech

The widget can read selected text, paragraphs, or page content aloud and provides a speech-rate control. Speech output uses the browser's Web Speech API (`speechSynthesis` and `SpeechSynthesisUtterance`). Available voices and languages come from the browser and operating system. If the required API is unavailable, speech controls cannot provide spoken output.

Sentence highlighting during speech is a separate option and depends on CSS Custom Highlight support. Timer sounds use the Web Audio API (`AudioContext`, with a WebKit-prefixed fallback in the source).

These are optional browser features; availability and behavior vary by browser and device. The widget does not ship speech voices.
