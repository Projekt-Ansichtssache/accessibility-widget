/** Dimmed overlay that leaves only the active reading band visible. */
export function createFocusMode(overlay: HTMLElement) {
  function clear(): void {
    overlay.classList.remove("visible");
    overlay.style.removeProperty("--focus-mask-top");
    overlay.style.removeProperty("--focus-mask-bottom");
    overlay.style.removeProperty("--focus-mask-left");
    overlay.style.removeProperty("--focus-mask-width");
  }

  function update(
    top: number,
    height: number,
    left = 0,
    width?: number,
  ): void {
    overlay.style.setProperty("--focus-mask-top", `${top}px`);
    overlay.style.setProperty("--focus-mask-bottom", `${top + height}px`);
    overlay.style.setProperty("--focus-mask-left", `${left}px`);
    if (width === undefined) {
      overlay.style.removeProperty("--focus-mask-width");
    } else {
      overlay.style.setProperty("--focus-mask-width", `${width}px`);
    }
    overlay.classList.add("visible");
  }

  return { update, clear };
}
