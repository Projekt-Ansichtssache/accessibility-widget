import { CONFIG } from "../core/config";
import type { MotionController, WidgetState } from "../types";

interface OriginalParagraphAttributes {
  role: string | null;
  tabIndex: string | null;
  expanded: string | null;
}

function elementsMatching(root: Node, selector: string): Element[] {
  const elements: Element[] = [];
  if (root instanceof Element && root.matches(selector)) elements.push(root);
  const parent = root as ParentNode;
  if (typeof parent.querySelectorAll === "function") {
    elements.push(...parent.querySelectorAll(selector));
  }
  return elements;
}

/** Builds a table of contents from page headings without changing their appearance. */
export function createPageOutline(
  outline: HTMLElement,
  getState: () => WidgetState,
  motion: MotionController,
) {
  const generatedHeadingIds = new Map<Element, string | null>();

  function update(): void {
    outline.replaceChildren();
    outline.hidden = !getState().summaryMode;

    if (!getState().summaryMode) {
      generatedHeadingIds.forEach((originalId, heading) => {
        if (originalId === null && heading.id.startsWith("a11y-heading-")) {
          heading.removeAttribute("id");
        }
      });
      generatedHeadingIds.clear();
      return;
    }

    const headings = Array.from(
      document.querySelectorAll("h1, h2, h3, h4, h5, h6"),
    ).filter(
      (heading) =>
        !heading.closest(`#${CONFIG.widgetId}`) && heading.textContent?.trim(),
    );

    headings.forEach((heading, index) => {
      if (!heading.id) {
        let id = `a11y-heading-${index + 1}`;
        while (document.getElementById(id)) id += "-x";
        generatedHeadingIds.set(heading, null);
        heading.id = id;
      }

      const link = document.createElement("a");
      link.href = `#${encodeURIComponent(heading.id)}`;
      link.textContent = heading.textContent?.trim() ?? "";
      link.style.paddingInlineStart = `${(Number(heading.tagName.slice(1)) - 1) * 10}px`;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        heading.scrollIntoView({
          behavior: motion.shouldReduceMotion() ? "auto" : "smooth",
          block: "start",
        });
      });
      outline.appendChild(link);
    });
  }

  return { update };
}

/** Marks long paragraphs as expandable and restores their original attributes on disable. */
export function createCollapsibleParagraphs(getState: () => WidgetState) {
  const originals = new Map<Element, OriginalParagraphAttributes>();

  function restore(): void {
    originals.forEach((original, paragraph) => {
      paragraph.classList.remove("a11y-collapsible");
      if (original.role === null) paragraph.removeAttribute("role");
      else paragraph.setAttribute("role", original.role);
      if (original.tabIndex === null) paragraph.removeAttribute("tabindex");
      else paragraph.setAttribute("tabindex", original.tabIndex);
      if (original.expanded === null)
        paragraph.removeAttribute("aria-expanded");
      else paragraph.setAttribute("aria-expanded", original.expanded);
    });
    originals.clear();
  }

  function update(root: Node = document.body): void {
    if (!getState().collapseLongParagraphs) {
      restore();
      return;
    }

    elementsMatching(root, "p").forEach((paragraph) => {
      if (paragraph.closest(`#${CONFIG.widgetId}`) || originals.has(paragraph))
        return;
      if (
        paragraph.querySelector(
          "a, button, input, select, textarea, [tabindex]",
        )
      )
        return;
      if ((paragraph.textContent?.trim().split(/\s+/).length ?? 0) < 90) return;

      originals.set(paragraph, {
        role: paragraph.getAttribute("role"),
        tabIndex: paragraph.getAttribute("tabindex"),
        expanded: paragraph.getAttribute("aria-expanded"),
      });
      paragraph.classList.add("a11y-collapsible");
      paragraph.setAttribute("role", "button");
      if (!paragraph.hasAttribute("tabindex"))
        paragraph.setAttribute("tabindex", "0");
      paragraph.setAttribute("aria-expanded", "false");
    });
  }

  function toggle(paragraph: Element | null): void {
    if (!paragraph || !paragraph.classList.contains("a11y-collapsible")) return;
    const expanded = paragraph.getAttribute("aria-expanded") === "true";
    paragraph.setAttribute("aria-expanded", String(!expanded));
  }

  return { update, restore, toggle };
}
