import { CONFIG } from "../core/config";
import type { MotionController, WidgetState } from "../types";

interface DynamicDependencies {
  getState(): WidgetState;
  motion: MotionController;
  bionic: { apply(root: Node): void; restore(): void };
  collapsible: { update(root?: Node): void };
  outline: { update(): void };
  readingTime: { schedule(): void };
}

/** Keeps page-dependent aids in sync with dynamically added content. */
export function createDynamicContent({
  getState,
  motion,
  bionic,
  collapsible,
  outline,
  readingTime,
}: DynamicDependencies) {
  let bionicActive = false;
  let distractionsPaused = false;
  let summaryActive = false;
  let observer: MutationObserver | null = null;
  let currentParagraph: Element | null = null;

  function updateParagraphHighlight(target: EventTarget | null): void {
    const state = getState();
    if (!state.highlightParagraph || !(target instanceof Element)) {
      currentParagraph?.removeAttribute("data-a11y-current-paragraph");
      currentParagraph = null;
      return;
    }

    const next = target.closest(CONFIG.textSelectors);
    if (!next || next.closest(`#${CONFIG.widgetId}`)) {
      currentParagraph?.removeAttribute("data-a11y-current-paragraph");
      currentParagraph = null;
      return;
    }
    if (next === currentParagraph) return;
    currentParagraph?.removeAttribute("data-a11y-current-paragraph");
    currentParagraph = next;
    currentParagraph.setAttribute("data-a11y-current-paragraph", "true");
  }

  function update(): void {
    const state = getState();

    if (state.bionicReading && !bionicActive) {
      bionic.apply(document.body);
      bionicActive = true;
    } else if (!state.bionicReading && bionicActive) {
      bionic.restore();
      bionicActive = false;
    }

    const reduceMotion = motion.shouldReduceMotion();
    if (reduceMotion && !distractionsPaused) {
      motion.pauseWithin(document);
      motion.pauseAnimationsWithin(document);
      distractionsPaused = true;
    } else if (!reduceMotion && distractionsPaused) {
      motion.resume();
      distractionsPaused = false;
    }

    const shouldObserve =
      state.bionicReading ||
      reduceMotion ||
      state.readingTime ||
      state.collapseLongParagraphs ||
      state.summaryMode;

    if (shouldObserve && !observer) {
      observer = new MutationObserver((records) => {
        records.forEach((record) =>
          record.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            if (getState().bionicReading) bionic.apply(node);
            if (motion.shouldReduceMotion()) {
              motion.pauseWithin(node);
              motion.pauseAnimationsWithin(node);
            }
            if (getState().collapseLongParagraphs) collapsible.update(node);
          }),
        );
        if (getState().summaryMode) outline.update();
        readingTime.schedule();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    } else if (!shouldObserve && observer) {
      observer.disconnect();
      observer = null;
    }

    collapsible.update(document.body);
    if (state.summaryMode !== summaryActive) {
      summaryActive = state.summaryMode;
      outline.update();
    }
    if (!state.highlightParagraph && currentParagraph) {
      currentParagraph.removeAttribute("data-a11y-current-paragraph");
      currentParagraph = null;
    }
  }

  return {
    update,
    updateParagraphHighlight,
    getCurrentParagraph: () => currentParagraph,
  };
}
