---
title: "Reading aids"
---

The widget includes tools that help visitors track or focus on page content:

- **Reading ruler:** a movable horizontal band; the movement setting supports snapping between positions or following pointer movement.
- **Focus mode:** emphasizes the current reading area and can mask surrounding content.
- **Reading magnifier:** provides an enlarged view near the pointer.
- **Reading progress:** displays progress through the page as the visitor scrolls.
- **Reading time:** estimates the time needed to read page text.
- **Page outline:** when enabled, presents page headings as navigation links and marks the current section. The marker updates as visitors scroll when the browser supports `IntersectionObserver`; results also depend on the page's headings.
- **Paragraph and sentence highlighting:** highlights the current paragraph or speech sentence. Sentence highlighting depends on the CSS Custom Highlight API.
- **Bionic Reading:** applies typographic emphasis to text.
- **Collapsible paragraphs:** let visitors collapse long paragraphs.

The tools operate on the document content available to the script. Complex or dynamically rendered pages may produce incomplete outlines, estimates, or highlights. Test with your site's actual content and controls.

The outline is a heading index, not a generated summary. The widget does not rewrite content, create short summaries, or convert text into Easy-to-Read language.

For spoken output, see [Focus and motion](/features/focus-and-motion/#text-to-speech).
