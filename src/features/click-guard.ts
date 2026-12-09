import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

const CLICKABLE_SELECTOR =
  'a[href], button, input, select, textarea, [role="button"], [role="link"], [onclick]';
const WIDGET_SELECTOR = `#${CONFIG.widgetId}`;
const DOUBLE_CLICK_WINDOW = 500;

/** Blocks rapid consecutive pointer clicks on the same page control. */
export function createClickGuard(
  getState: () => WidgetState,
  doc: Document = document,
) {
  let enabled = false;
  let lastTarget: Element | null = null;
  let lastClickAt = 0;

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
      return;
    }

    const source = path.find(
      (part): part is Element => part instanceof Element,
    );
    const target = source?.closest(CLICKABLE_SELECTOR) ?? null;
    if (!target || target.matches(":disabled, [aria-disabled='true']")) return;

    const now = Date.now();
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
    }
  }

  return { setEnabled };
}
