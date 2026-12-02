import type { Translator, WidgetState } from "../types";

/** Scroll progress indicator rendered inside the shadow root. */
export function createReadingProgress(
  container: HTMLElement,
  fill: HTMLElement,
  label: HTMLElement,
  getState: () => WidgetState,
  t: Translator,
) {
  function update(): void {
    container.classList.toggle("visible", !!getState().readingProgress);

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    const percent = Math.round(progress * 100);

    fill.style.width = `${percent}%`;
    container.setAttribute("aria-valuenow", String(percent));
    container.setAttribute(
      "aria-valuetext",
      t("readingProgressPercentAria", { percent }),
    );
    label.textContent =
      percent === 0
        ? t("readingProgressLabel")
        : t("readingProgressPercentLabel", { percent });
  }

  return { update, refreshText: update };
}
