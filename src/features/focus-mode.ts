/** Dimmed overlay that leaves only the active reading band visible. */
export function createFocusMode(overlay: HTMLElement) {
  function clear(): void {
    overlay.classList.remove("visible");
    overlay.style.removeProperty("--focus-mask-top");
    overlay.style.removeProperty("--focus-mask-bottom");
  }

  function update(top: number, height: number): void {
    overlay.style.setProperty("--focus-mask-top", `${top}px`);
    overlay.style.setProperty("--focus-mask-bottom", `${top + height}px`);
    overlay.classList.add("visible");
  }

  return { update, clear };
}
