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
  const headingSelector = "h1, h2, h3, h4, h5, h6";
  const outlineSelector = `${headingSelector}, main, nav, search, footer, [role="search"]`;
  const generatedHeadingIds = new Map<Element, string | null>();
  let intersectionObserver: IntersectionObserver | null = null;
  let resizeHandler: (() => void) | null = null;
  let currentLink: HTMLAnchorElement | null = null;

  function isVisible(element: Element): boolean {
    let current: Element | null = element;
    while (current) {
      if (current.hasAttribute("hidden")) return false;
      const style =
        typeof getComputedStyle === "function"
          ? getComputedStyle(current)
          : null;
      if (style?.display === "none" || style?.visibility === "hidden")
        return false;
      current = current.parentElement;
    }
    return true;
  }

  function getEntryLabel(element: Element): string {
    const ariaLabel = element.getAttribute("aria-label")?.trim();
    if (ariaLabel) return ariaLabel;
    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy) {
      const label = labelledBy
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
        .filter(Boolean)
        .join(" ");
      if (label) return label;
    }
    const heading = /^H[1-6]$/.test(element.tagName);
    if (heading) return element.textContent?.trim() ?? "";
    const labels: Record<string, string> = {
      MAIN: "Main content",
      NAV: "Navigation",
      SEARCH: "Search",
      FOOTER: "Footer",
    };
    return labels[element.tagName] ?? "Search";
  }

  function clearCurrentLink(): void {
    currentLink?.removeAttribute("aria-current");
    currentLink?.classList.remove("current");
    currentLink = null;
  }

  function updateCurrentLink(
    headings: Element[],
    links: Map<Element, HTMLAnchorElement>,
  ): void {
    if (!headings.length) {
      clearCurrentLink();
      return;
    }

    let activeHeading: Element | null = null;
    let firstVisibleHeading: Element | null = null;

    headings.forEach((heading) => {
      const bounds = heading.getBoundingClientRect();
      if (
        firstVisibleHeading === null &&
        bounds.bottom > 0 &&
        bounds.top < window.innerHeight
      ) {
        firstVisibleHeading = heading;
      }
      if (bounds.top <= 1) activeHeading = heading;
    });

    activeHeading = activeHeading ?? firstVisibleHeading;
    const nextLink = activeHeading ? (links.get(activeHeading) ?? null) : null;
    if (nextLink === currentLink) return;
    clearCurrentLink();
    currentLink = nextLink;
    currentLink?.setAttribute("aria-current", "location");
    currentLink?.classList.add("current");
  }

  function stopTracking(): void {
    intersectionObserver?.disconnect();
    intersectionObserver = null;
    if (resizeHandler) window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
    clearCurrentLink();
  }

  function startTracking(
    headings: Element[],
    links: Map<Element, HTMLAnchorElement>,
  ): void {
    if (typeof IntersectionObserver === "undefined") return;

    const observe = (): void => {
      intersectionObserver?.disconnect();
      const bottomInset = Math.max(0, window.innerHeight - 1);
      intersectionObserver = new IntersectionObserver(
        () => updateCurrentLink(headings, links),
        { rootMargin: `0px 0px -${bottomInset}px 0px`, threshold: 0 },
      );
      headings.forEach((heading) => intersectionObserver?.observe(heading));
    };

    resizeHandler = observe;
    window.addEventListener("resize", resizeHandler);
    observe();
  }

  function update(): void {
    outline.replaceChildren();
    outline.hidden = !getState().summaryMode;

    if (!getState().summaryMode) {
      stopTracking();
      generatedHeadingIds.forEach((originalId, heading) => {
        if (originalId === null && heading.id.startsWith("a11y-heading-")) {
          heading.removeAttribute("id");
        }
      });
      generatedHeadingIds.clear();
      return;
    }

    stopTracking();
    const headings = Array.from(
      document.querySelectorAll(outlineSelector),
    ).filter(
      (heading) =>
        !heading.closest(`#${CONFIG.widgetId}`) &&
        isVisible(heading) &&
        getEntryLabel(heading),
    );
    const links = new Map<Element, HTMLAnchorElement>();

    headings.forEach((heading, index) => {
      if (!heading.id) {
        let id = `a11y-heading-${index + 1}`;
        while (document.getElementById(id)) id += "-x";
        generatedHeadingIds.set(heading, null);
        heading.id = id;
      }

      const link = document.createElement("a");
      link.href = `#${encodeURIComponent(heading.id)}`;
      link.textContent = getEntryLabel(heading);
      const level = /^H[1-6]$/.test(heading.tagName)
        ? Number(heading.tagName.slice(1))
        : 1;
      link.style.paddingInlineStart = `${(level - 1) * 10}px`;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        heading.scrollIntoView({
          behavior: motion.shouldReduceMotion() ? "auto" : "smooth",
          block: "start",
        });
        const hadTabIndex = heading.hasAttribute("tabindex");
        if (!hadTabIndex) heading.setAttribute("tabindex", "-1");
        (heading as HTMLElement).focus({ preventScroll: true });
        if (!hadTabIndex) {
          heading.addEventListener(
            "blur",
            () => heading.removeAttribute("tabindex"),
            { once: true },
          );
        }
      });
      links.set(heading, link);
      outline.appendChild(link);
    });

    updateCurrentLink(headings, links);
    startTracking(headings, links);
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
