import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

const MAGNIFIER_SOURCE_SELECTOR =
  "p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, td, th, label, article, section, div";

/** Magnifying lens that renders a styled clone of the text beneath the pointer. */
export function createReadingMagnifier(
  container: HTMLElement,
  viewport: HTMLElement,
  content: HTMLElement,
  getState: () => WidgetState,
) {
  let source: Element | null = null;
  let clone: HTMLElement | null = null;

  function clear(): void {
    container.classList.remove("visible");
    source = null;
    clone = null;
    content.replaceChildren();
  }

  function copyComputedStyles(original: Element, copy: Element): void {
    const computed = getComputedStyle(original);
    for (let index = 0; index < computed.length; index += 1) {
      const property = computed[index];
      (copy as HTMLElement).style.setProperty(
        property,
        computed.getPropertyValue(property),
        "important",
      );
    }
    Array.from(original.children).forEach((child, index) => {
      const childCopy = copy.children[index];
      if (childCopy) copyComputedStyles(child, childCopy);
    });
  }

  function update(x: number, y: number): void {
    if (!getState().readingMagnifier) return;

    const target = document.elementFromPoint(x, y);
    if (
      !target ||
      target.closest(
        `#${CONFIG.widgetId}, script, style, noscript, iframe, video, audio`,
      )
    ) {
      clear();
      return;
    }

    const nextSource = target.closest(MAGNIFIER_SOURCE_SELECTOR) || target;
    const bounds = nextSource.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    if (nextSource !== source) {
      source = nextSource;
      clone = source.cloneNode(true) as HTMLElement;
      copyComputedStyles(source, clone);
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("inert", "");
      const cloneStyle = clone.style;
      cloneStyle.setProperty("position", "absolute", "important");
      cloneStyle.setProperty("left", "0", "important");
      cloneStyle.setProperty("top", "0", "important");
      cloneStyle.setProperty("width", `${bounds.width}px`, "important");
      cloneStyle.setProperty("height", `${bounds.height}px`, "important");
      cloneStyle.setProperty("max-width", "none", "important");
      cloneStyle.setProperty("max-height", "none", "important");
      cloneStyle.setProperty("margin", "0", "important");
      cloneStyle.setProperty("transform-origin", "top left", "important");
      content.replaceChildren(clone);
    }

    const scale = 2;
    const localX = Math.max(0, Math.min(bounds.width, x - bounds.left));
    const localY = Math.max(0, Math.min(bounds.height, y - bounds.top));
    clone?.style.setProperty("transform", `scale(${scale})`, "important");
    clone?.style.setProperty(
      "left",
      `${viewport.clientWidth / 2 - localX * scale}px`,
      "important",
    );
    clone?.style.setProperty(
      "top",
      `${viewport.clientHeight / 2 - localY * scale}px`,
      "important",
    );

    const lensLeft = Math.max(8, Math.min(window.innerWidth - 308, x + 24));
    const lensTop = Math.max(8, Math.min(window.innerHeight - 168, y + 24));
    container.style.left = `${lensLeft}px`;
    container.style.top = `${lensTop}px`;
    container.classList.add("visible");
  }

  function sync(): void {
    container.classList.toggle(
      "visible",
      !!getState().readingMagnifier && !!clone,
    );
    container.setAttribute("aria-hidden", String(!getState().readingMagnifier));
  }

  return { update, sync, clear };
}
