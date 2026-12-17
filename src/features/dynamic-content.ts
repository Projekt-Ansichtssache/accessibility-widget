import { CONFIG } from "../core/config";
import type { MotionController, WidgetState } from "../types";

interface DynamicDependencies {
  getState(): WidgetState;
  motion: MotionController;
  textAdjustments: { applyDynamic(root: Node): void };
  bionic: { apply(root: Node): void; restore(): void };
  collapsible: { update(root?: Node): void };
  motorTargets: { update(root?: Node): void; restore(): void };
  outline: { update(): void };
  readingTime: { schedule(): void };
}

const headingSelector = "h1, h2, h3, h4, h5, h6";
const widgetSelector = `#${CONFIG.widgetId}`;

function containsRelevantHeading(node: Node): boolean {
  const element = node instanceof Element ? node : (node as Text).parentElement;
  if (!element) return false;
  if (element.closest(widgetSelector)) return false;
  return (
    element.matches(headingSelector) ||
    element.closest(headingSelector) !== null ||
    !!element.querySelector(headingSelector)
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
    return [
      ...(record.type === "characterData" ? [record.target] : []),
      ...record.addedNodes,
      ...record.removedNodes,
    ].some(containsRelevantHeading);
  });
}

/** Keeps page-dependent aids in sync with dynamically added content. */
export function createDynamicContent({
  getState,
  motion,
  textAdjustments,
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
  let mutationFrame: number | null = null;
  const pendingMutationNodes = new Set<Node>();
  const pendingHeadingUpdate = { value: false };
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

  function isWithinWidget(node: Node): boolean {
    const widget = document.getElementById(CONFIG.widgetId);
    return widget !== null && (node === widget || widget.contains(node));
  }

  function isBionicContent(node: Node): boolean {
    if (!(node instanceof Element)) return false;
    return (
      node.matches(".a11y-bionic-word") ||
      node.closest(".a11y-bionic-word") !== null
    );
  }

  function getPageElement(node: Node): Element | null {
    if (isWithinWidget(node) || isBionicContent(node)) return null;
    if (node.nodeType === Node.ELEMENT_NODE) return node as Element;
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (parent && !isWithinWidget(parent) && !isBionicContent(parent))
        return parent;
    }
    return null;
  }

  function processPendingMutations(): void {
    mutationFrame = null;
    const nodes = [...pendingMutationNodes];
    pendingMutationNodes.clear();
    const updateOutline = pendingHeadingUpdate.value;
    pendingHeadingUpdate.value = false;

    if (getState().summaryMode && updateOutline) scheduleOutlineUpdate();
    if (!nodes.length) return;

    nodes.forEach((node) => {
      const element = getPageElement(node);
      if (!element) return;
      const current = getState();
      if (current.profile === "motor" || current.largeTargets)
        motorTargets.update(element);
      if (
        current.textSize !== 100 ||
        current.lineHeight !== 100 ||
        current.letterSpacing !== 100
      ) {
        textAdjustments.applyDynamic(element);
      }
      if (current.bionicReading) bionic.apply(element);
      if (motion.shouldReduceMotion()) {
        motion.pauseWithin(element);
        motion.pauseAnimationsWithin(element);
      }
      if (current.collapseLongParagraphs) collapsible.update(element);
    });
    readingTime.schedule();
  }

  function scheduleMutationProcessing(records: MutationRecord[]): void {
    records.forEach((record) => {
      if (record.target instanceof Element && isWithinWidget(record.target))
        return;

      const addedNodes = Array.from(record.addedNodes);
      const removedNodes = Array.from(record.removedNodes);
      // Bionic Reading replaces a text node with its own wrapper. Ignore that
      // generated record to avoid rescanning the same paragraph on every pass.
      const isBionicReplacement =
        addedNodes.length > 0 &&
        addedNodes.every(isBionicContent) &&
        removedNodes.every((node) => node.nodeType === Node.TEXT_NODE);
      if (isBionicReplacement) return;

      const changedNodes =
        record.type === "characterData"
          ? [record.target]
          : [...addedNodes, ...removedNodes];
      const pageNodes = changedNodes
        .map(getPageElement)
        .filter((node): node is Element => node !== null);
      if (!pageNodes.length) return;

      pageNodes.forEach((node) => pendingMutationNodes.add(node));
      pendingHeadingUpdate.value ||= hasHeadingChanges([record]);
    });

    if (pendingMutationNodes.size && mutationFrame === null) {
      mutationFrame = window.requestAnimationFrame(processPendingMutations);
    }
  }

  function cancelMutationProcessing(): void {
    if (mutationFrame !== null) window.cancelAnimationFrame(mutationFrame);
    mutationFrame = null;
    pendingMutationNodes.clear();
    pendingHeadingUpdate.value = false;
  }

  function scheduleMotorRefresh(): void {
    const state = getState();
    if (
      (state.profile !== "motor" && !state.largeTargets) ||
      motorRefreshTimer !== null
    )
      return;
    motorRefreshTimer = window.setTimeout(() => {
      motorRefreshTimer = null;
      const current = getState();
      if (current.profile === "motor" || current.largeTargets)
        motorTargets.update(document.body);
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
    const shouldMarkMotorTargets =
      state.profile === "motor" || state.largeTargets;
    if (shouldMarkMotorTargets) {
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
      shouldMarkMotorTargets;

    if (shouldObserve && !observer) {
      observer = new MutationObserver(scheduleMutationProcessing);
      observer.observe(document.body, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    } else if (!shouldObserve && observer) {
      observer.disconnect();
      observer = null;
      cancelMutationProcessing();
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
