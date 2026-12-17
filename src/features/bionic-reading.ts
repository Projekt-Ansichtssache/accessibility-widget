import { CONFIG } from "../core/config";

const EXCLUDED_TEXT_SELECTOR = `#${CONFIG.widgetId}, script, style, noscript, input, textarea, select, [contenteditable], a[href^="mailto:"], [id^="cloak"], [class*="cloak"], [data-email-cloak], .a11y-bionic-word, [aria-hidden="true"]`;

/** Splits text nodes into bold-prefixed words and restores the originals on disable. */
export function createBionicReading() {
  const originals = new Map<Element, Text>();

  function apply(root: Node): void {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (
          !node.nodeValue?.trim() ||
          !parent ||
          parent.closest(EXCLUDED_TEXT_SELECTOR)
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes: Text[] = [];
    while (walker.nextNode()) {
      if (walker.currentNode instanceof Text)
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach((textNode) => {
      const parts = textNode.nodeValue?.match(/\s+|[^\s]+/g);
      if (!parts || !textNode.parentNode) return;

      const container = document.createElement("span");
      container.className = "a11y-bionic-word";
      parts.forEach((part) => {
        if (/^\s+$/.test(part)) {
          container.appendChild(document.createTextNode(part));
          return;
        }
        const boldLength = Math.max(1, Math.ceil(part.length * 0.4));
        const bold = document.createElement("strong");
        bold.textContent = part.slice(0, boldLength);
        container.append(bold, document.createTextNode(part.slice(boldLength)));
      });

      originals.set(container, textNode);
      textNode.replaceWith(container);
    });
  }

  function restore(): void {
    originals.forEach((original, container) => {
      if (container.parentNode) container.replaceWith(original);
    });
    originals.clear();
  }

  return { apply, restore };
}
