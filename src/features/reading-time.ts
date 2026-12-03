import type { Translator, WidgetState } from "../types";

/** Estimates reading time for the current section or the main page content. */
export function createReadingTime(
  row: HTMLElement,
  output: HTMLElement,
  getState: () => WidgetState,
  t: Translator,
) {
  let currentScope: Element | null = null;
  let frame = 0;

  function calculate(scope: Element | null = null): void {
    const source =
      scope ||
      currentScope ||
      document.querySelector("main, [role='main'], article") ||
      document.body;
    const words =
      source.textContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
    const minutes = Math.max(1, Math.ceil(words / 200));
    output.textContent = t("readingTimeApprox", { minutes });
  }

  function updateScope(target: EventTarget | null): void {
    if (!getState().readingTime || !(target instanceof Element)) return;
    const nextScope = target.closest("section, article, main, [role='main']");
    if (nextScope === currentScope) return;
    currentScope = nextScope;
    calculate(nextScope);
  }

  function schedule(): void {
    if (!getState().readingTime || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      calculate();
    });
  }

  function sync(): void {
    row.hidden = !getState().readingTime;
    if (getState().readingTime) calculate();
  }

  function resetScope(): void {
    currentScope = null;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    calculate();
  }

  return {
    calculate,
    updateScope,
    schedule,
    sync,
    resetScope,
    refreshText: () => calculate(),
  };
}
