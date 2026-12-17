import { CONFIG } from "./core/config";
import { dispatchMotionPreferenceChange } from "./core/events";
import { detectLanguage } from "./core/language";
import { getState, loadState } from "./core/state";
import { createMotionReduction } from "./features/motion-reduction";
import { createGlobalStyles } from "./features/text-adjustments";
import { t } from "./i18n";
import { createWidget } from "./ui/widget";

/**
 * Standalone IIFE entry point. No exports and no runtime dependencies:
 * the built script only initialises itself on the host page.
 */
const initializationKey = Symbol.for(
  "projekt-ansichtssache.accessibility-widget.initialized",
);

function init(): void {
  const initializedWindow = window as unknown as Record<symbol, unknown>;
  if (initializedWindow[initializationKey]) return;

  loadState();

  const translator = (
    key: Parameters<typeof t>[0],
    params?: Parameters<typeof t>[1],
  ) => t(key, params, detectLanguage(getState().language));

  const motion = createMotionReduction(getState, () =>
    document.getElementById(CONFIG.widgetId),
  );
  const globalStyles = createGlobalStyles(getState, translator, motion);

  const motionPreference =
    window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
  const handleMotionPreferenceChange = (): void => {
    motion.applyGlobal();
    dispatchMotionPreferenceChange();
  };
  if (motionPreference?.addEventListener) {
    motionPreference.addEventListener("change", handleMotionPreferenceChange);
  } else if (motionPreference?.addListener) {
    motionPreference.addListener(handleMotionPreferenceChange);
  }

  globalStyles.apply();
  createWidget(globalStyles, motion);
  initializedWindow[initializationKey] = true;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
