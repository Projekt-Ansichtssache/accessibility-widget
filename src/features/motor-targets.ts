import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  'input:not([type="hidden"])',
  "select",
  "textarea",
  "summary",
  "label",
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[tabindex]:not([tabindex="-1"])',
  "[onclick]",
  '[contenteditable="true"]',
].join(", ");

const POINTER_SCAN_SELECTOR = "div, span, li, img, svg, p, td, figure";
const CANDIDATE_SELECTOR = `${INTERACTIVE_SELECTOR}, ${POINTER_SCAN_SELECTOR}`;
const TEXT_FLOW_SELECTOR =
  "p, li, td, th, dd, blockquote, figcaption, h1, h2, h3, h4, h5, h6, label";
const TARGET_ATTRIBUTE = "data-a11y-target";
const ICON_ATTRIBUTE = "data-a11y-icon-target";
const WIDGET_SELECTOR = `#${CONFIG.widgetId}`;
const BATCH_THRESHOLD = 500;
const BATCH_SIZE = 200;

interface OriginalMarkers {
  target: string | null;
  icon: string | null;
}

/** Finds and marks page controls for the motor profile. */
export function createMotorTargets(getState: () => WidgetState) {
  const markedElements = new Set<Element>();
  let originalMarkers = new WeakMap<Element, OriginalMarkers>();
  let pendingElements: Element[] = [];
  let pendingIndex = 0;
  const pendingSet = new Set<Element>();
  let batchFrame: number | null = null;

  function isEnabled(): boolean {
    const state = getState();
    return state.profile === "motor" || state.largeTargets;
  }

  function restoreElement(element: Element): void {
    const original = originalMarkers.get(element);
    if (!original) return;

    if (original.target === null) element.removeAttribute(TARGET_ATTRIBUTE);
    else element.setAttribute(TARGET_ATTRIBUTE, original.target);

    if (original.icon === null) element.removeAttribute(ICON_ATTRIBUTE);
    else element.setAttribute(ICON_ATTRIBUTE, original.icon);

    originalMarkers.delete(element);
    markedElements.delete(element);
  }

  function cancelBatch(): void {
    if (batchFrame !== null) {
      window.cancelAnimationFrame(batchFrame);
      batchFrame = null;
    }
    pendingElements = [];
    pendingIndex = 0;
    pendingSet.clear();
  }

  function restore(): void {
    cancelBatch();
    markedElements.forEach(restoreElement);
    markedElements.clear();
    originalMarkers = new WeakMap<Element, OriginalMarkers>();
  }

  function isVisible(element: Element, style: CSSStyleDeclaration): boolean {
    if (style.display === "none" || style.visibility === "hidden") return false;
    const bounds = element.getBoundingClientRect();
    return bounds.width > 0 && bounds.height > 0;
  }

  function isCheckControl(element: Element): boolean {
    if (element.tagName !== "INPUT") return false;
    const type = element.getAttribute("type")?.toLowerCase();
    return type === "checkbox" || type === "radio";
  }

  function isIconOnly(element: Element): boolean {
    if (element.tagName !== "BUTTON" && element.tagName !== "A") return false;
    return !element.textContent?.trim() && !!element.querySelector("svg, img");
  }

  function unmark(element: Element): void {
    restoreElement(element);
  }

  function processElement(element: Element): void {
    if (element.closest(WIDGET_SELECTOR)) {
      unmark(element);
      return;
    }
    const markedAncestor = element.closest(`[${TARGET_ATTRIBUTE}]`);
    if (markedAncestor && markedAncestor !== element) {
      unmark(element);
      return;
    }

    const style = getComputedStyle(element);
    const isSemanticControl = element.matches(INTERACTIVE_SELECTOR);
    const hasPointerCursor =
      element.matches(POINTER_SCAN_SELECTOR) && style.cursor === "pointer";
    if (!isSemanticControl && !hasPointerCursor) {
      unmark(element);
      return;
    }
    if (!isVisible(element, style)) {
      unmark(element);
      return;
    }
    if (originalMarkers.has(element)) return;

    let target: string;
    if (isCheckControl(element)) {
      target = "check";
    } else if (style.display === "inline") {
      target = element.closest(TEXT_FLOW_SELECTOR) ? "inline" : "inline-box";
    } else {
      target = "block";
    }

    originalMarkers.set(element, {
      target: element.getAttribute(TARGET_ATTRIBUTE),
      icon: element.getAttribute(ICON_ATTRIBUTE),
    });
    markedElements.add(element);
    element.setAttribute(TARGET_ATTRIBUTE, target);
    if (isIconOnly(element)) element.setAttribute(ICON_ATTRIBUTE, "true");
    else element.removeAttribute(ICON_ATTRIBUTE);
  }

  function scheduleBatch(): void {
    if (batchFrame !== null) return;
    batchFrame = window.requestAnimationFrame(() => {
      batchFrame = null;
      if (!isEnabled()) {
        restore();
        return;
      }

      const end = Math.min(pendingIndex + BATCH_SIZE, pendingElements.length);
      while (pendingIndex < end) {
        const element = pendingElements[pendingIndex];
        pendingIndex += 1;
        pendingSet.delete(element);
        processElement(element);
      }

      if (pendingIndex < pendingElements.length) {
        scheduleBatch();
      } else {
        pendingElements = [];
        pendingIndex = 0;
        pendingSet.clear();
      }
    });
  }

  function collectCandidates(root: Node): Element[] {
    const candidates = new Set<Element>();
    if (
      root.nodeType === Node.ELEMENT_NODE &&
      (root as Element).matches(CANDIDATE_SELECTOR)
    ) {
      candidates.add(root as Element);
    }

    const queryRoot = root as ParentNode;
    if (typeof queryRoot.querySelectorAll === "function") {
      queryRoot
        .querySelectorAll<Element>(CANDIDATE_SELECTOR)
        .forEach((element) => candidates.add(element));
    }
    return [...candidates];
  }

  function update(root: Node = document.body): void {
    if (!isEnabled()) {
      restore();
      return;
    }

    const candidates = collectCandidates(root);
    const batchInProgress =
      batchFrame !== null || pendingIndex < pendingElements.length;
    if (!batchInProgress && candidates.length <= BATCH_THRESHOLD) {
      candidates.forEach(processElement);
      return;
    }

    candidates.forEach((element) => {
      if (pendingSet.has(element)) return;
      pendingSet.add(element);
      pendingElements.push(element);
    });
    scheduleBatch();
  }

  return { update, restore };
}
