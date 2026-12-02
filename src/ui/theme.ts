import type { WidgetState } from "../types";

/** Keeps the shadow UI in sync with system/light/dark widget appearance. */
export function setupWidgetTheme(
  host: HTMLElement,
  getState: () => WidgetState,
) {
  const systemScheme =
    window.matchMedia?.("(prefers-color-scheme: dark)") ?? null;

  function update(): void {
    const dark =
      getState().widgetTheme === "dark" ||
      (getState().widgetTheme === "system" && !!systemScheme?.matches);
    host.toggleAttribute("data-dark-theme", dark);
  }

  if (systemScheme?.addEventListener) {
    systemScheme.addEventListener("change", update);
  } else if (systemScheme?.addListener) {
    systemScheme.addListener(update);
  }

  return { update };
}
