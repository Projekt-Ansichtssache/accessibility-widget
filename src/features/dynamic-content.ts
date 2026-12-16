import { CONFIG } from "../core/config";
import type { MotionController, WidgetState } from "../types";

interface DynamicDependencies {
  getState(): WidgetState;
  motion: MotionController;
  bionic: { apply(root: Node): void; restore(): void };
  collapsible: { update(root?: Node): void };
  motorTargets: { update(root?: Node): void; restore(): void };
  outline: { update(): void };
  readingTime: { schedule(): void };
}

const headingSelector = "h1, h2, h3, h4, h5, h6";
const widgetSelector = `#${CONFIG.widgetId}`;

function containsRelevantHeading(node: Node): boolean {
  if (node.nodeType !== Node.ELEMENT_NODE) return false;
  const element = node as Element;
  if (element.closest(widgetSelector)) return false;
  return (
    element.matches(headingSelector) || !!element.querySelector(headingSelector)
  );
}

function hasHeadingChanges(records: MutationRecord[]): boolean {
  return records.some((record) => {
    if (
      record.target instanceof Element &&
      record.target.closest(widgetSelector)
    ) {
      return false;
    }
    return [...record.addedNodes, ...record.removedNodes].some(
      containsRelevantHeading,
    );
  });
}

/** Keeps page-dependent aids in sync with dynamically added content. */
export function createDynamicContent({
  getState,
  motion,
  bionic,
  collapsible,
  motorTargets,
  outline,
  readingTime,
}: DynamicDependencies) {
  let bionicActive = false;
  let distractionsPaused = false;
  let summaryActive = false;
  let observer: MutationObserver | null = null;
  let outlineFrame: number | null = null;
  let currentParagraph: Element | null = null;
  let motorRefreshTimer: number | null = null;
  let motorRefreshListenersActive = false;

  function cancelOutlineUpdate(): void {
    if (outlineFrame === null) return;
    window.cancelAnimationFrame(outlineFrame);
    outlineFrame = null;
  }

  function scheduleOutlineUpdate(): void {
    if (outlineFrame !== null) return;
    outlineFrame = window.requestAnimationFrame(() => {
      outlineFrame = null;
      if (getState().summaryMode) outline.update();
    });
  }

  function scheduleMotorRefresh(): void {
    if (getState().profile !== "motor" || motorRefreshTimer !== null) return;
    motorRefreshTimer = window.setTimeout(() => {
      motorRefreshTimer = null;
      if (getState().profile === "motor") motorTargets.update(document.body);
    }, 150);
  }

  function startMotorRefreshListeners(): void {
    if (motorRefreshListenersActive) return;
    motorRefreshListenersActive = true;
    window.addEventListener("scroll", scheduleMotorRefresh, { passive: true });
    window.addEventListener("load", scheduleMotorRefresh, true);
  }

  function stopMotorRefreshListeners(): void {
    if (motorRefreshTimer !== null) {
      window.clearTimeout(motorRefreshTimer);
      motorRefreshTimer = null;
    }
    if (!motorRefreshListenersActive) return;
    motorRefreshListenersActive = false;
    window.removeEventListener("scroll", scheduleMotorRefresh);
    window.removeEventListener("load", scheduleMotorRefresh, true);
  }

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
    if (state.profile === "motor") {
      startMotorRefreshListeners();
      motorTargets.update(document.body);
    } else {
      stopMotorRefreshListeners();
      motorTargets.restore();
    }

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
      state.summaryMode ||
      state.profile === "motor";

    if (shouldObserve && !observer) {
      observer = new MutationObserver((records) => {
        records.forEach((record) => {
          if (getState().profile === "motor") {
            record.removedNodes.forEach((node) => {
              if (node.nodeType === Node.ELEMENT_NODE) {
                motorTargets.update(node);
              }
            });
          }
          record.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            if (getState().profile === "motor") motorTargets.update(node);
            if (getState().bionicReading) bionic.apply(node);
            if (motion.shouldReduceMotion()) {
              motion.pauseWithin(node);
              motion.pauseAnimationsWithin(node);
            }
            if (getState().collapseLongParagraphs) collapsible.update(node);
          });
        });
        if (getState().summaryMode && hasHeadingChanges(records))
          scheduleOutlineUpdate();
        readingTime.schedule();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    } else if (!shouldObserve && observer) {
      observer.disconnect();
      observer = null;
      cancelOutlineUpdate();
    }

    collapsible.update(document.body);
    if (state.summaryMode !== summaryActive) {
      summaryActive = state.summaryMode;
      if (!summaryActive) cancelOutlineUpdate();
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
