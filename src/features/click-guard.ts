import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

const CLICKABLE_SELECTOR =
  'a[href], button, input, select, textarea, [role="button"], [role="link"], [onclick]';
const LINK_SELECTOR = 'a[href], area[href], [role="link"]';
const BUTTON_CONTROL_SELECTOR =
  "button, input, select, textarea, [role='button']";
const WIDGET_SELECTOR = `#${CONFIG.widgetId}`;
const DOUBLE_CLICK_WINDOW = 1200;
const ARMED_LINK_ATTRIBUTE = "data-a11y-double-click-armed";

/** Requires a confirming click to follow page links and suppresses duplicate controls. */
export function createClickGuard(
  getState: () => WidgetState,
  doc: Document = document,
) {
  let enabled = false;
  let lastTarget: Element | null = null;
  let lastClickAt = 0;
  let armedLink: Element | null = null;
  let armedIndicator: Element | null = null;
  let armedLinkAt = 0;
  let armedTimer: number | null = null;

  function clearArmedLink(): void {
    armedIndicator?.removeAttribute(ARMED_LINK_ATTRIBUTE);
    armedLink = null;
    armedIndicator = null;
    armedLinkAt = 0;
    if (armedTimer !== null) {
      doc.defaultView?.clearTimeout(armedTimer);
      armedTimer = null;
    }
  }

  function onClick(event: MouseEvent): void {
    if (
      !enabled ||
      !getState().doubleClickProtection ||
      event.detail === 0 ||
      event.button !== 0
    )
      return;

    const path = event.composedPath();
    if (
      path.some(
        (part) => part instanceof Element && part.matches(WIDGET_SELECTOR),
      )
    ) {
      clearArmedLink();
      return;
    }

    const source = path.find(
      (part): part is Element => part instanceof Element,
    );
    const imageTarget =
      path.find(
        (part): part is Element =>
          part instanceof Element && part.tagName === "IMG",
      ) ?? null;
    const linkTarget = source?.closest(LINK_SELECTOR) ?? null;
    const target =
      linkTarget ?? source?.closest(CLICKABLE_SELECTOR) ?? imageTarget;
    if (!target || target.matches(":disabled, [aria-disabled='true']")) {
      clearArmedLink();
      return;
    }

    const now = Date.now();
    const imageInteraction =
      !linkTarget &&
      imageTarget !== null &&
      !target.matches(BUTTON_CONTROL_SELECTOR);
    if (linkTarget || imageInteraction) {
      if (
        target === armedLink &&
        now - armedLinkAt >= 0 &&
        now - armedLinkAt < DOUBLE_CLICK_WINDOW
      ) {
        clearArmedLink();
        return;
      }

      clearArmedLink();
      armedLink = target;
      armedLinkAt = now;
      armedIndicator =
        target.tagName === "AREA" ? (imageTarget ?? target) : target;
      armedIndicator.setAttribute(ARMED_LINK_ATTRIBUTE, "");
      const view = doc.defaultView;
      if (view) {
        armedTimer = view.setTimeout(() => {
          if (armedLink === target) clearArmedLink();
        }, DOUBLE_CLICK_WINDOW);
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    clearArmedLink();
    if (
      target === lastTarget &&
      now - lastClickAt >= 0 &&
      now - lastClickAt < DOUBLE_CLICK_WINDOW
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    lastTarget = target;
    lastClickAt = now;
  }

  function setEnabled(nextEnabled: boolean): void {
    if (enabled === nextEnabled) return;
    enabled = nextEnabled;
    if (enabled) doc.addEventListener("click", onClick, true);
    else {
      doc.removeEventListener("click", onClick, true);
      lastTarget = null;
      lastClickAt = 0;
      clearArmedLink();
    }
  }

  return { setEnabled };
}
