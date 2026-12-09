import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

const CLICKABLE_SELECTOR =
  'a[href], button, [role="button"], [role="link"], [onclick]';
const WIDGET_SELECTOR = `#${CONFIG.widgetId}`;

/** Activates a page control after the pointer remains over it for a while. */
export function createDwellClick(
  getState: () => WidgetState,
  doc: Document = document,
  schedule: typeof setTimeout = setTimeout,
  cancel: typeof clearTimeout = clearTimeout,
) {
  let enabled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let timerGeneration = 0;
  let pendingTarget: HTMLElement | null = null;
  let activatedTarget: HTMLElement | null = null;
  let startX = 0;
  let startY = 0;

  function clearPending(): void {
    timerGeneration++;
    if (timer !== null) cancel(timer);
    timer = null;
    pendingTarget = null;
  }

  function targetFromEvent(event: PointerEvent): HTMLElement | null {
    const path = event.composedPath();
    if (
      path.some(
        (part) => part instanceof Element && part.matches(WIDGET_SELECTOR),
      )
    ) {
      return null;
    }

    for (const part of path) {
      if (!(part instanceof Element)) continue;
      const target = part.closest<HTMLElement>(CLICKABLE_SELECTOR);
      if (!target) continue;
      if (target.matches(":disabled, [aria-disabled='true']")) return null;
      return target;
    }
    return null;
  }

  function onPointerMove(event: PointerEvent): void {
    if (
      !enabled ||
      (event.pointerType !== "mouse" && event.pointerType !== "pen")
    ) {
      clearPending();
      return;
    }

    const target = targetFromEvent(event);
    if (!target) {
      clearPending();
      activatedTarget = null;
      return;
    }

    if (target !== activatedTarget && activatedTarget) activatedTarget = null;
    if (target === activatedTarget) return;

    const moved =
      Math.hypot(event.clientX - startX, event.clientY - startY) > 8;
    if (pendingTarget === target && !moved) return;

    clearPending();
    pendingTarget = target;
    startX = event.clientX;
    startY = event.clientY;
    const generation = ++timerGeneration;
    timer = schedule(() => {
      if (generation !== timerGeneration) return;
      timer = null;
      if (
        !enabled ||
        !getState().dwellClick ||
        pendingTarget !== target ||
        !target.isConnected ||
        target.matches(":disabled, [aria-disabled='true']")
      ) {
        clearPending();
        return;
      }

      pendingTarget = null;
      activatedTarget = target;
      target.click();
    }, getState().dwellTime);
  }

  function onPointerDown(event: PointerEvent): void {
    clearPending();
    activatedTarget = targetFromEvent(event);
  }

  function setEnabled(nextEnabled: boolean): void {
    if (enabled === nextEnabled) return;
    enabled = nextEnabled;
    if (enabled) {
      doc.addEventListener("pointermove", onPointerMove);
      doc.addEventListener("pointerdown", onPointerDown);
    } else {
      doc.removeEventListener("pointermove", onPointerMove);
      doc.removeEventListener("pointerdown", onPointerDown);
      clearPending();
      activatedTarget = null;
    }
  }

  return { setEnabled };
}
