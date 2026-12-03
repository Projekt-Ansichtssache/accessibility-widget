/** Tab list behaviour inside the shadow root. */
export function setupTabs(shadow: ShadowRoot) {
  const tabButtons = Array.from(
    shadow.querySelectorAll<HTMLButtonElement>("button.tab"),
  );
  const panels = Array.from(shadow.querySelectorAll<HTMLElement>(".tab-panel"));

  function switchTab(button: HTMLButtonElement): void {
    tabButtons.forEach((candidate) => {
      candidate.classList.remove("active");
      candidate.setAttribute("aria-selected", "false");
      candidate.setAttribute("tabindex", "-1");
    });
    panels.forEach((panel) => panel.classList.add("hidden"));

    button.classList.add("active");
    button.setAttribute("aria-selected", "true");
    button.setAttribute("tabindex", "0");
    const controls = button.getAttribute("aria-controls");
    const target = controls ? shadow.getElementById(controls) : null;
    if (target) target.classList.remove("hidden");
  }

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => switchTab(button));
    button.addEventListener("keydown", (event) => {
      const index = tabButtons.indexOf(button);
      let next = -1;
      if (event.key === "ArrowRight") next = (index + 1) % tabButtons.length;
      if (event.key === "ArrowLeft")
        next = (index - 1 + tabButtons.length) % tabButtons.length;
      if (next >= 0) {
        event.preventDefault();
        tabButtons[next].focus();
        switchTab(tabButtons[next]);
      }
    });
  });

  return {
    switchTab(id: string): void {
      const button = shadow.getElementById(id);
      if (button instanceof HTMLButtonElement) switchTab(button);
    },
  };
}
