import { CONFIG } from "../core/config";

const CUSTOM_CONTROL_SELECTOR = '[onclick], [role="button"], [role="link"]';
const NATIVE_CONTROL_SELECTOR =
  'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"])';

interface EnhancedControl {
  originalRole: string | null;
  assignedRole: "button" | null;
  keydown: (event: KeyboardEvent) => void;
  keyup: (event: KeyboardEvent) => void;
}

/** Adds keyboard activation to explicit custom controls without changing native ones. */
export function createKeyboardNavigation() {
  const enhanced = new Map<HTMLElement, EnhancedControl>();
  let observer: MutationObserver | null = null;
  let enabled = false;

  function isMarkedInteractive(element: HTMLElement): boolean {
    const role =
      element.getAttribute("role")?.trim().toLowerCase().split(/\s+/)[0] ??
      null;
    const original = enhanced.get(element);
    if (original?.assignedRole === role && !element.hasAttribute("onclick")) {
      return false;
    }
    if (role && role !== "button" && role !== "link") return false;
    return (
      element.hasAttribute("onclick") || role === "button" || role === "link"
    );
  }

  function isDisabled(element: HTMLElement): boolean {
    return (
      element.hasAttribute("disabled") ||
      element.getAttribute("aria-disabled") === "true"
    );
  }

  function enhance(element: HTMLElement): void {
    if (
      enhanced.has(element) ||
      element.hasAttribute("tabindex") ||
      element.matches(NATIVE_CONTROL_SELECTOR) ||
      element.closest(`#${CONFIG.widgetId}`) ||
      isDisabled(element) ||
      !isMarkedInteractive(element)
    ) {
      return;
    }

    const originalRole = element.getAttribute("role");
    const assignedRole =
      originalRole === null || !originalRole.trim() ? "button" : null;
    if (assignedRole) element.setAttribute("role", assignedRole);
    element.setAttribute("tabindex", "0");

    const keydown = (event: KeyboardEvent): void => {
      if (event.target !== element || isDisabled(element)) {
        return;
      }

      const role = element.getAttribute("role");
      if (event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) element.click();
      } else if (role === "button" && event.key === " ") {
        event.preventDefault();
      }
    };
    const keyup = (event: KeyboardEvent): void => {
      if (
        event.target === element &&
        event.key === " " &&
        element.getAttribute("role") === "button" &&
        !isDisabled(element)
      ) {
        event.preventDefault();
        element.click();
      }
    };

    element.addEventListener("keydown", keydown);
    element.addEventListener("keyup", keyup);
    enhanced.set(element, {
      originalRole,
      assignedRole,
      keydown,
      keyup,
    });
  }

  function scan(root: HTMLElement): void {
    if (root !== document.body) enhance(root);
    root
      .querySelectorAll<HTMLElement>(CUSTOM_CONTROL_SELECTOR)
      .forEach(enhance);
  }

  function restore(element: HTMLElement): void {
    const original = enhanced.get(element);
    if (!original) return;

    element.removeEventListener("keydown", original.keydown);
    element.removeEventListener("keyup", original.keyup);
    if (element.getAttribute("tabindex") === "0") {
      element.removeAttribute("tabindex");
    }
    if (
      original.assignedRole &&
      element.getAttribute("role") === original.assignedRole
    ) {
      if (original.originalRole === null) element.removeAttribute("role");
      else element.setAttribute("role", original.originalRole);
    }
    enhanced.delete(element);
  }

  function restoreTree(root: HTMLElement): void {
    enhanced.forEach((_original, element) => {
      if (element === root || root.contains(element)) restore(element);
    });
  }

  function setEnabled(nextEnabled: boolean): void {
    if (enabled === nextEnabled) return;
    enabled = nextEnabled;

    if (!enabled) {
      observer?.disconnect();
      observer = null;
      enhanced.forEach((_original, element) => restore(element));
      return;
    }

    scan(document.body);
    observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (
          record.type === "attributes" &&
          record.target instanceof HTMLElement
        ) {
          const element = record.target;
          if (
            enhanced.has(element) &&
            (!isMarkedInteractive(element) || isDisabled(element))
          ) {
            restore(element);
          } else {
            enhance(element);
          }
          return;
        }

        record.removedNodes.forEach((node) => {
          if (node instanceof HTMLElement) restoreTree(node);
        });
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node);
        });
      });
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["aria-disabled", "disabled", "onclick", "role"],
      childList: true,
      subtree: true,
    });
  }

  return { setEnabled };
}
