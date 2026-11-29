"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/core/config.ts
  var CONFIG, DEFAULTS, STEPPERS, PROFILE_IDS;
  var init_config = __esm({
    "src/core/config.ts"() {
      "use strict";
      CONFIG = {
        storageKey: "a11y-widget-state",
        widgetId: "a11y-widget-root",
        textSelectors: "p, li, blockquote, figcaption, td, th"
      };
      DEFAULTS = {
        language: "auto",
        widgetTheme: "system",
        profile: null,
        contrast: "normal",
        textSize: 100,
        lineHeight: 100,
        letterSpacing: 100,
        textAlign: "standard",
        linkHighlight: false,
        headingHighlight: false,
        focusMode: false,
        reduceDistractions: false,
        hideDistractions: false,
        bionicReading: false,
        wordSpacing: 100,
        readingFont: "system",
        constrainLineWidth: false,
        highlightParagraph: false,
        highlightSentence: false,
        grayscale: false,
        readingRuler: false,
        rulerMovement: "snap",
        readingProgress: false,
        readingMagnifier: false,
        speechRate: 1,
        readingTime: false,
        pomodoroEnabled: false,
        pomodoroMinutes: 25,
        breakMinutes: 5,
        timerSound: false,
        summaryMode: false,
        collapseLongParagraphs: false,
        colorTheme: "normal",
        reducedSaturation: false,
        calmNotifications: true,
        rulerHeight: 100
      };
      STEPPERS = {
        textSize: { step: 10, min: 60, max: 400 },
        lineHeight: { step: 10, min: 60, max: 200 },
        letterSpacing: { step: 5, min: 50, max: 200 }
      };
      PROFILE_IDS = [
        "vision",
        "dyslexie",
        "adhs",
        "motor",
        "kognitiv",
        "epilepsie"
      ];
    }
  });

  // src/core/events.ts
  function onMotionPreferenceChange(handler) {
    window.addEventListener(MOTION_PREFERENCE_EVENT, handler);
  }
  function dispatchMotionPreferenceChange() {
    window.dispatchEvent(new Event(MOTION_PREFERENCE_EVENT));
  }
  var MOTION_PREFERENCE_EVENT;
  var init_events = __esm({
    "src/core/events.ts"() {
      "use strict";
      MOTION_PREFERENCE_EVENT = "a11y-motion-preference-change";
    }
  });

  // src/core/language.ts
  function detectLanguage(language) {
    if (language === "de" || language === "en") return language;
    const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const value of browserLanguages || []) {
      const current = String(value || "").toLowerCase();
      if (current.startsWith("de")) return "de";
      if (current.startsWith("en")) return "en";
    }
    return "de";
  }
  function setDocumentLanguage(language) {
    document.documentElement.lang = language;
  }
  var init_language = __esm({
    "src/core/language.ts"() {
      "use strict";
    }
  });

  // src/core/storage.ts
  function readStoredState() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  function writeStoredState(state2) {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(state2));
      return true;
    } catch {
      return false;
    }
  }
  var init_storage = __esm({
    "src/core/storage.ts"() {
      "use strict";
      init_config();
    }
  });

  // src/presets/accessibility.ts
  var PROFILE_PRESETS, PREVIOUS_DYSLEXIA_PRESETS;
  var init_accessibility = __esm({
    "src/presets/accessibility.ts"() {
      "use strict";
      PROFILE_PRESETS = {
        vision: {
          textSize: 150,
          lineHeight: 130,
          letterSpacing: 105,
          contrast: "high",
          linkHighlight: true,
          headingHighlight: true,
          readingFont: "atkinson",
          constrainLineWidth: true
        },
        adhs: {
          focusMode: true,
          readingRuler: true,
          reduceDistractions: true,
          hideDistractions: false,
          bionicReading: false,
          lineHeight: 130,
          letterSpacing: 100,
          wordSpacing: 100,
          textAlign: "left",
          highlightParagraph: false,
          highlightSentence: false,
          readingProgress: true,
          readingTime: false,
          summaryMode: false,
          collapseLongParagraphs: false,
          constrainLineWidth: false,
          readingFont: "system",
          pomodoroEnabled: false,
          rulerHeight: 100,
          colorTheme: "normal",
          reducedSaturation: false,
          grayscale: false,
          calmNotifications: true
        },
        dyslexie: {
          readingFont: "opendyslexic",
          textSize: 110,
          lineHeight: 120,
          letterSpacing: 110,
          wordSpacing: 105,
          textAlign: "left",
          readingRuler: true,
          focusMode: false,
          constrainLineWidth: false,
          colorTheme: "cream"
        },
        kognitiv: {
          readingFont: "atkinson",
          textSize: 110,
          lineHeight: 130,
          letterSpacing: 105,
          wordSpacing: 105,
          textAlign: "left",
          constrainLineWidth: true,
          reduceDistractions: true,
          calmNotifications: true
        }
      };
      PREVIOUS_DYSLEXIA_PRESETS = [
        {
          textSize: 120,
          lineHeight: 170,
          letterSpacing: 160,
          wordSpacing: 150,
          constrainLineWidth: false
        },
        {
          textSize: 115,
          lineHeight: 150,
          letterSpacing: 115,
          wordSpacing: 110,
          constrainLineWidth: true
        }
      ];
    }
  });

  // src/core/state.ts
  function oneOf(value, allowed, fallback) {
    return typeof value === "string" && allowed.includes(value) ? value : fallback;
  }
  function nullableOneOf(value, allowed) {
    return typeof value === "string" && allowed.includes(value) ? value : null;
  }
  function numberValue(value, fallback) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
      return Number(value);
    }
    return fallback;
  }
  function booleanValue(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
  }
  function normalizeState(raw) {
    const source = typeof raw === "object" && raw !== null ? raw : {};
    return {
      language: oneOf(source.language, ["auto", "de", "en"], DEFAULTS.language),
      widgetTheme: oneOf(source.widgetTheme, ["system", "light", "dark"], DEFAULTS.widgetTheme),
      profile: nullableOneOf(source.profile, PROFILE_IDS),
      contrast: oneOf(source.contrast, ["normal", "dark", "light", "high"], DEFAULTS.contrast),
      textSize: numberValue(source.textSize, DEFAULTS.textSize),
      lineHeight: numberValue(source.lineHeight, DEFAULTS.lineHeight),
      letterSpacing: numberValue(source.letterSpacing, DEFAULTS.letterSpacing),
      textAlign: oneOf(source.textAlign, ["standard", "left", "center"], DEFAULTS.textAlign),
      linkHighlight: booleanValue(source.linkHighlight, DEFAULTS.linkHighlight),
      headingHighlight: booleanValue(source.headingHighlight, DEFAULTS.headingHighlight),
      focusMode: booleanValue(source.focusMode, DEFAULTS.focusMode),
      reduceDistractions: booleanValue(source.reduceDistractions, DEFAULTS.reduceDistractions),
      hideDistractions: booleanValue(source.hideDistractions, DEFAULTS.hideDistractions),
      bionicReading: booleanValue(source.bionicReading, DEFAULTS.bionicReading),
      wordSpacing: numberValue(source.wordSpacing, DEFAULTS.wordSpacing),
      readingFont: oneOf(
        source.readingFont,
        ["system", "atkinson", "lexend", "opendyslexic"],
        DEFAULTS.readingFont
      ),
      constrainLineWidth: booleanValue(source.constrainLineWidth, DEFAULTS.constrainLineWidth),
      highlightParagraph: booleanValue(source.highlightParagraph, DEFAULTS.highlightParagraph),
      highlightSentence: booleanValue(source.highlightSentence, DEFAULTS.highlightSentence),
      grayscale: booleanValue(source.grayscale, DEFAULTS.grayscale),
      readingRuler: booleanValue(source.readingRuler, DEFAULTS.readingRuler),
      rulerMovement: oneOf(source.rulerMovement, ["snap", "pointer"], DEFAULTS.rulerMovement),
      readingProgress: booleanValue(source.readingProgress, DEFAULTS.readingProgress),
      readingMagnifier: booleanValue(source.readingMagnifier, DEFAULTS.readingMagnifier),
      speechRate: numberValue(source.speechRate, DEFAULTS.speechRate),
      readingTime: booleanValue(source.readingTime, DEFAULTS.readingTime),
      pomodoroEnabled: booleanValue(source.pomodoroEnabled, DEFAULTS.pomodoroEnabled),
      pomodoroMinutes: numberValue(source.pomodoroMinutes, DEFAULTS.pomodoroMinutes),
      breakMinutes: numberValue(source.breakMinutes, DEFAULTS.breakMinutes),
      timerSound: booleanValue(source.timerSound, DEFAULTS.timerSound),
      summaryMode: booleanValue(source.summaryMode, DEFAULTS.summaryMode),
      collapseLongParagraphs: booleanValue(
        source.collapseLongParagraphs,
        DEFAULTS.collapseLongParagraphs
      ),
      colorTheme: oneOf(
        source.colorTheme,
        ["normal", "soft", "sepia", "dark", "cream", "lightblue"],
        DEFAULTS.colorTheme
      ),
      reducedSaturation: booleanValue(source.reducedSaturation, DEFAULTS.reducedSaturation),
      calmNotifications: booleanValue(source.calmNotifications, DEFAULTS.calmNotifications),
      rulerHeight: numberValue(source.rulerHeight, DEFAULTS.rulerHeight)
    };
  }
  function migrateState(current) {
    let migrated = false;
    if (current.rulerHeight < 60 || current.rulerHeight > 240) {
      current.rulerHeight = Math.min(240, Math.max(60, current.rulerHeight));
      migrated = true;
    }
    if (current.profile === "adhs" && current.colorTheme === "soft") {
      current.colorTheme = DEFAULTS.colorTheme;
      migrated = true;
    }
    if (current.profile === "adhs" && current.focusMode && !current.readingRuler) {
      current.readingRuler = true;
      migrated = true;
    }
    if (current.profile === "dyslexie") {
      const usesDefaultTypography = current.readingFont === DEFAULTS.readingFont && current.textSize === DEFAULTS.textSize && current.lineHeight === DEFAULTS.lineHeight && current.letterSpacing === DEFAULTS.letterSpacing && current.wordSpacing === DEFAULTS.wordSpacing;
      const usesPreviousPreset = PREVIOUS_DYSLEXIA_PRESETS.some(
        (preset) => Object.entries(preset).every(
          ([key, value]) => current[key] === value
        )
      );
      if (usesDefaultTypography || usesPreviousPreset) {
        Object.assign(current, PROFILE_PRESETS.dyslexie);
        migrated = true;
      }
    }
    return migrated;
  }
  function getState() {
    return state;
  }
  function setSetting(key, value) {
    state[key] = value;
  }
  function setValidatedSetting(key, value) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return;
    const field = key;
    const current = state[field];
    if (typeof current === "number" && typeof value === "number" && Number.isFinite(value)) {
      Object.assign(state, { [field]: value });
    } else if (typeof current === "string" && typeof value === "string") {
      Object.assign(state, { [field]: value });
    }
  }
  function toggleBooleanSetting(key) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return;
    const field = key;
    if (typeof state[field] !== "boolean") return;
    Object.assign(state, { [field]: !state[field] });
  }
  function loadState() {
    const stored = readStoredState();
    if (stored === null) return;
    state = normalizeState(stored);
    if (migrateState(state)) writeStoredState(state);
  }
  function setSaveStatusHandler(handler) {
    saveStatusHandler = handler;
  }
  function saveState() {
    const success = writeStoredState(state);
    saveStatusHandler?.(success);
  }
  function resetState() {
    state = { ...DEFAULTS };
  }
  var state, saveStatusHandler;
  var init_state = __esm({
    "src/core/state.ts"() {
      "use strict";
      init_config();
      init_storage();
      init_accessibility();
      state = { ...DEFAULTS };
      saveStatusHandler = null;
    }
  });

  // src/features/motion-reduction.ts
  function getAnimationTarget(animation) {
    const effect = animation.effect;
    if (!effect || !("target" in effect)) return null;
    return effect.target instanceof Element ? effect.target : null;
  }
  function createMotionReduction(getState2, getHost) {
    const pausedVideos = /* @__PURE__ */ new Map();
    const pausedAnimations = /* @__PURE__ */ new Set();
    const pausedCarousels = /* @__PURE__ */ new Map();
    let mediaObserver = null;
    function shouldReduceMotion() {
      const prefersReducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      return getState2().profile === "epilepsie" || getState2().reduceDistractions || prefersReducedMotion;
    }
    function updateWidgetMotionState() {
      getHost()?.toggleAttribute("data-reduced-motion", shouldReduceMotion());
    }
    function elementsMatching2(root, selector) {
      const elements = [];
      if (root instanceof Element && root.matches(selector)) elements.push(root);
      const parent = root;
      if (typeof parent.querySelectorAll === "function") {
        elements.push(...parent.querySelectorAll(selector));
      }
      return elements;
    }
    function pauseAutoplayMedia(root = document) {
      if (!shouldReduceMotion()) {
        pausedVideos.forEach((hadAutoplay, video) => {
          if (hadAutoplay && video.isConnected) video.setAttribute("autoplay", "");
        });
        pausedVideos.clear();
        return;
      }
      elementsMatching2(root, "video[autoplay]").forEach((element) => {
        if (!(element instanceof HTMLVideoElement)) return;
        if (!pausedVideos.has(element)) pausedVideos.set(element, element.hasAttribute("autoplay"));
        element.pause();
        element.removeAttribute("autoplay");
      });
    }
    function updateMediaObserver() {
      if (!shouldReduceMotion()) {
        mediaObserver?.disconnect();
        mediaObserver = null;
        return;
      }
      if (mediaObserver) return;
      mediaObserver = new MutationObserver((records) => {
        if (!shouldReduceMotion()) return;
        records.forEach(
          (record) => record.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) pauseAutoplayMedia(node);
          })
        );
      });
      mediaObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
    function applyGlobal() {
      updateWidgetMotionState();
      pauseAutoplayMedia();
      updateMediaObserver();
    }
    function pauseWithin(root) {
      pauseAutoplayMedia(root);
    }
    function pauseAnimationsWithin(root) {
      elementsMatching2(root, CAROUSEL_SELECTOR).forEach((element) => {
        const swiper = element.swiper;
        if (swiper?.autoplay?.running && !pausedCarousels.has(element)) {
          swiper.autoplay.stop?.();
          pausedCarousels.set(element, () => swiper.autoplay?.start?.());
        }
        const jquery = window.jQuery;
        if (jquery?.fn?.slick && jquery(element).hasClass("slick-initialized") && !pausedCarousels.has(element)) {
          const slider = jquery(element).slick("getSlick");
          if (slider?.slickPause) {
            slider.slickPause();
            pausedCarousels.set(element, () => slider.slickPlay?.());
          }
        }
      });
      if (!document.getAnimations) return;
      document.getAnimations().forEach((animation) => {
        const target = getAnimationTarget(animation);
        const insideRoot = target !== null && (root === document || target === root || root.contains && root.contains(target));
        if (insideRoot && animation.playState === "running") {
          animation.pause();
          pausedAnimations.add(animation);
        }
      });
    }
    function resume() {
      if (shouldReduceMotion()) return;
      pausedAnimations.forEach((animation) => {
        if (animation.playState === "paused") animation.play();
      });
      pausedAnimations.clear();
      pausedCarousels.forEach((resumeCarousel) => resumeCarousel());
      pausedCarousels.clear();
    }
    function restore() {
      pausedVideos.forEach((hadAutoplay, video) => {
        if (hadAutoplay && video.isConnected) video.setAttribute("autoplay", "");
      });
      pausedVideos.clear();
      mediaObserver?.disconnect();
      mediaObserver = null;
    }
    return {
      shouldReduceMotion,
      applyGlobal,
      restore,
      pauseWithin,
      pauseAnimationsWithin,
      resume
    };
  }
  var CAROUSEL_SELECTOR;
  var init_motion_reduction = __esm({
    "src/features/motion-reduction.ts"() {
      "use strict";
      CAROUSEL_SELECTOR = '[data-carousel], [class*="carousel"], [class*="slider"], [class*="swiper"]';
    }
  });

  // src/features/contrast.ts
  function createContrastAdjustments(getState2) {
    const originals = /* @__PURE__ */ new Map();
    function restore() {
      originals.forEach((original, element) => {
        if (!element.isConnected) return;
        if (original.value) {
          element.style.setProperty("border-color", original.value, original.priority);
        } else {
          element.style.removeProperty("border-color");
        }
      });
      originals.clear();
    }
    function apply() {
      if (getState2().contrast !== "high") {
        restore();
        return;
      }
      document.querySelectorAll(CONTRAST_TARGETS).forEach((element) => {
        if (!originals.has(element)) {
          originals.set(element, {
            value: element.style.getPropertyValue("border-color"),
            priority: element.style.getPropertyPriority("border-color")
          });
        }
        const backgrounds = [];
        for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
          const values = getComputedStyle(ancestor).backgroundColor.match(/[\d.]+/g)?.map(Number);
          if (values && values.length >= 3) {
            const alpha = values.length > 3 ? values[3] : 1;
            backgrounds.push({ color: values.slice(0, 3), alpha });
            if (alpha >= 1) break;
          }
        }
        let background = [255, 255, 255];
        for (let index = backgrounds.length - 1; index >= 0; index--) {
          const layer = backgrounds[index];
          background = background.map(
            (channel, channelIndex) => layer.color[channelIndex] * layer.alpha + channel * (1 - layer.alpha)
          );
        }
        const luminance = background[0] * 0.299 + background[1] * 0.587 + background[2] * 0.114;
        const borderColor = luminance > 127 ? "#111" : "#fff";
        if (element.style.getPropertyValue("border-color") !== borderColor || element.style.getPropertyPriority("border-color") !== "important") {
          element.style.setProperty("border-color", borderColor, "important");
        }
      });
    }
    return { apply, restore };
  }
  var CONTRAST_TARGETS;
  var init_contrast = __esm({
    "src/features/contrast.ts"() {
      "use strict";
      init_config();
      CONTRAST_TARGETS = `body > :not(#${CONFIG.widgetId}), body > :not(#${CONFIG.widgetId}) *`;
    }
  });

  // src/styles/global.ts
  function buildGlobalCSS(state2, t2) {
    const txtScale = state2.textSize / 100;
    const lh = state2.lineHeight / 100;
    const ls = state2.letterSpacing / 100;
    const wordSpacing = (state2.wordSpacing / 100 - 1) * 0.25;
    const fontFamilies = {
      system: "Arial, Helvetica, sans-serif",
      atkinson: '"Atkinson Hyperlegible", Arial, sans-serif',
      lexend: "Lexend, Arial, sans-serif",
      opendyslexic: '"OpenDyslexic", Arial, sans-serif'
    };
    const readingFontFamily = fontFamilies[state2.readingFont] || fontFamilies.system;
    const pageFilters = [];
    if (state2.profile === "vision") pageFilters.push("contrast(1.2)");
    if (state2.grayscale) pageFilters.push("grayscale(1)");
    if (state2.colorTheme === "sepia") pageFilters.push("sepia(0.35)");
    if (state2.colorTheme === "dark") pageFilters.push("invert(0.92) hue-rotate(180deg)");
    if (state2.colorTheme === "soft") pageFilters.push("saturate(0.72)");
    if (state2.reducedSaturation) pageFilters.push("saturate(0.55)");
    const pageFilter = pageFilters.join(" ") || "none";
    return `
/* ── A11y Widget Global Styles ─────────────────────────────── */

/* Text sizing & spacing on html */
html.a11y-active {
  font-size: ${Math.round(txtScale * 100) / 100 * 100}% !important;
}
html.a11y-active {
  line-height: ${lh} !important;
  letter-spacing: ${(ls - 1) * 0.2}em !important;
}

body.a11y-profile-vision ${EXCLUDE} :focus-visible,
body.a11y-profile-motor ${EXCLUDE} :focus-visible {
  outline: 3px solid #005fcc !important;
  outline-offset: 3px !important;
}

/* ── Profiles ──────────────────────────────────────────────── */

/* Seitenfilter bleiben auf Seiteninhalte begrenzt. */
html.a11y-page-filter body > :not(#a11y-widget-root) {
  filter: ${pageFilter};
}

/* Dyslexia */
body.a11y-profile-dyslexie${EXCLUDE},
body.a11y-profile-dyslexie ${EXCLUDE} {
  font-family: ${readingFontFamily} !important;
  letter-spacing: ${(ls - 1) * 0.2}em !important;
  word-spacing: ${wordSpacing}em !important;
  line-height: ${lh} !important;
  text-align: left !important;
}

/* Motor */
body.a11y-profile-motor ${EXCLUDE} a,
body.a11y-profile-motor ${EXCLUDE} button,
body.a11y-profile-motor ${EXCLUDE} input,
body.a11y-profile-motor ${EXCLUDE} select,
body.a11y-profile-motor ${EXCLUDE} textarea,
body.a11y-profile-motor ${EXCLUDE} [role="button"],
body.a11y-profile-motor ${EXCLUDE} [onclick] {
  min-height: 44px !important;
  min-width: 44px !important;
  padding: 12px 18px !important;
  font-size: 1.1em !important;
}
/* Cognitive */
body.a11y-profile-kognitiv${EXCLUDE} {
  font-family: ${readingFontFamily} !important;
  line-height: ${lh} !important;
  letter-spacing: ${(ls - 1) * 0.2}em !important;
}
body.a11y-profile-kognitiv${EXCLUDE} *:not(#a11y-widget-root) {
  font-family: ${readingFontFamily} !important;
  line-height: ${lh} !important;
  letter-spacing: ${(ls - 1) * 0.2}em !important;
}
body.a11y-profile-kognitiv ${EXCLUDE} img {
  max-width: 100%;
  height: auto;
}

/* Epilepsy – kill animations */
body.a11y-profile-epilepsie > :not(#a11y-widget-root),
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *::before,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *::after {
  animation-duration: 0.001s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.001s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
}
body.a11y-profile-epilepsie > :not(#a11y-widget-root) video,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) iframe {
  animation: none !important;
}

@media (prefers-reduced-motion: reduce) {
  body > :not(#a11y-widget-root),
  body > :not(#a11y-widget-root) *,
  body > :not(#a11y-widget-root) *::before,
  body > :not(#a11y-widget-root) *::after {
    animation-duration: 0.001s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001s !important;
    scroll-behavior: auto !important;
  }
}

/* ── Contrast modes ────────────────────────────────────────── */
html.a11y-contrast-dark body {
  background-color: #1a1a2e !important;
  color: #e0e0e0 !important;
}
html.a11y-contrast-dark body${EXCLUDE} * {
  border-color: #444 !important;
}
html.a11y-contrast-dark body ${EXCLUDE} img {
  opacity: 0.85;
}

html.a11y-contrast-light body {
  background-color: #fdfdfd !important;
  color: #222 !important;
}

html.a11y-contrast-high {
  background-color: #000 !important;
}
html.a11y-contrast-high body {
  background-color: #000 !important;
  background-image: none !important;
  color: #fff !important;
}
html.a11y-contrast-high body > :not(#a11y-widget-root),
html.a11y-contrast-high body > :not(#a11y-widget-root) * {
  background-color: #000 !important;
  background-image: none !important;
  color: #fff !important;
  border-color: #fff !important;
}
html.a11y-contrast-high body ${EXCLUDE} a {
  color: #0ff !important;
}
@media (prefers-color-scheme: light) {
  html.a11y-contrast-high {
    background-color: #fff !important;
  }
  html.a11y-contrast-high body {
    background-color: #fff !important;
    background-image: none !important;
    color: #111 !important;
  }
  html.a11y-contrast-high body > :not(#a11y-widget-root),
  html.a11y-contrast-high body > :not(#a11y-widget-root) * {
    background-color: #fff !important;
    background-image: none !important;
    color: #111 !important;
    border-color: #111 !important;
  }
  html.a11y-contrast-high body ${EXCLUDE} a {
    color: #005fcc !important;
  }
}

/* ── Text alignment ────────────────────────────────────────── */
body.a11y-align-left ${EXCLUDE} * {
  text-align: left !important;
}
body.a11y-align-center ${EXCLUDE} * {
  text-align: center !important;
}

/* ── Link highlight ────────────────────────────────────────── */
html.a11y-link-highlight body${EXCLUDE} a,
html.a11y-link-highlight body${EXCLUDE} a * {
  color: #006b5f !important;
  font-weight: 650 !important;
  text-decoration: underline !important;
  text-decoration-thickness: 2px !important;
  text-underline-offset: 2px !important;
  background-color: transparent !important;
  border-bottom: none !important;
  padding-bottom: 0 !important;
  border-radius: 0 !important;
}
html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a,
html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a * {
  color: #ffeb3b !important;
}
@media (prefers-color-scheme: light) {
  html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a,
  html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a * {
    color: #006b5f !important;
  }
}

/* ── Heading highlight ─────────────────────────────────────── */
body.a11y-heading-highlight ${EXCLUDE} h1,
body.a11y-heading-highlight ${EXCLUDE} h2,
body.a11y-heading-highlight ${EXCLUDE} h3,
body.a11y-heading-highlight ${EXCLUDE} h4,
body.a11y-heading-highlight ${EXCLUDE} h5,
body.a11y-heading-highlight ${EXCLUDE} h6 {
  border-left: 5px solid #ff6600 !important;
  background-color: rgba(255, 102, 0, 0.10) !important;
  padding: 8px 14px !important;
  margin: 12px 0 !important;
  border-radius: 0 8px 8px 0 !important;
}

body.a11y-reduce-distractions > :not(#a11y-widget-root),
body.a11y-reduce-distractions > :not(#a11y-widget-root) *,
body.a11y-reduce-distractions > :not(#a11y-widget-root) *::before,
body.a11y-reduce-distractions > :not(#a11y-widget-root) *::after {
  animation-duration: 0.001s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  animation-play-state: paused !important;
  transition-duration: 0.001s !important;
  scroll-behavior: auto !important;
}
body.a11y-hide-distractions ${EXCLUDE} :is(aside, [role="dialog"], [aria-modal="true"], [class*="cookie"], [class*="banner"], [class*="popup"], [class*="newsletter"], [class*="sidebar"]) {
  display: none !important;
}
body.a11y-reduce-distractions ${EXCLUDE} :is([data-parallax], [class*="parallax"]) {
  background-attachment: scroll !important;
  transform: none !important;
}
body.a11y-reduce-distractions ${EXCLUDE} :is([data-carousel], [class*="carousel"], [class*="slider"], [class*="swiper"], marquee, blink) {
  animation-play-state: paused !important;
  scroll-behavior: auto !important;
}
body.a11y-bionic ${EXCLUDE} .a11y-bionic-word strong {
  font-weight: 800 !important;
}
body.a11y-font-atkinson ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th) {
  font-family: "Atkinson Hyperlegible", Arial, sans-serif !important;
}
body.a11y-font-lexend ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th) {
  font-family: Lexend, Arial, sans-serif !important;
}
body.a11y-font-opendyslexic ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th) {
  font-family: "OpenDyslexic", Arial, sans-serif !important;
}
body.a11y-background-cream > :not(#a11y-widget-root),
body.a11y-background-cream ${EXCLUDE} :is(main, [role="main"], article, section, p, li, blockquote) {
  background-color: #f5f0df !important;
  color: #20252b !important;
}
body.a11y-background-lightblue > :not(#a11y-widget-root),
body.a11y-background-lightblue ${EXCLUDE} :is(main, [role="main"], article, section, p, li, blockquote) {
  background-color: #eaf4fb !important;
  color: #1c2833 !important;
}
body.a11y-word-spacing ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th) {
  word-spacing: ${wordSpacing}em !important;
}
body.a11y-limit-width ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th) {
  max-width: 60ch !important;
  margin-inline: auto !important;
}
body.a11y-highlight-paragraph ${EXCLUDE} :is(p, li, blockquote, figcaption, td, th):not([data-a11y-current-paragraph]) {
  opacity: 0.55 !important;
}
body.a11y-highlight-paragraph ${EXCLUDE} [data-a11y-current-paragraph] {
  background-color: rgba(255, 220, 80, 0.22) !important;
  outline: 2px solid rgba(120, 90, 0, 0.55) !important;
  outline-offset: 3px !important;
  opacity: 1 !important;
}
body.a11y-collapse-long ${EXCLUDE} p.a11y-collapsible:not([aria-expanded="true"]) {
  max-height: 7em !important;
  overflow: hidden !important;
  position: relative !important;
  padding-bottom: 1.7em !important;
  cursor: pointer;
}
body.a11y-collapse-long ${EXCLUDE} p.a11y-collapsible::after {
  content: "${t2("showMore")}";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 6px 0 0;
  background: inherit;
  color: #004b9b;
  font-weight: 700;
  text-decoration: underline;
}
body.a11y-collapse-long ${EXCLUDE} p.a11y-collapsible[aria-expanded="true"]::after {
  content: "${t2("showLess")}";
}
body.a11y-collapse-long ${EXCLUDE} p.a11y-collapsible:focus-visible {
  outline: 3px solid #005fcc !important;
  outline-offset: 3px !important;
}
::highlight(a11y-speech) {
  background-color: #ffe66d;
  color: #111;
}

`;
  }
  var EXCLUDE;
  var init_global = __esm({
    "src/styles/global.ts"() {
      "use strict";
      EXCLUDE = ":not(#a11y-widget-root)";
    }
  });

  // src/styles/fonts.ts
  function ensureElement(tagName) {
    if (fontElement?.tagName.toLowerCase() !== tagName) {
      fontElement?.remove();
      fontElement = document.createElement(tagName);
      fontElement.id = FONT_STYLESHEET_ID;
      if (tagName === "link") {
        fontElement.rel = "stylesheet";
      }
      document.head.appendChild(fontElement);
    }
    return fontElement;
  }
  function updateReadingFontStylesheet(font) {
    if (font === "opendyslexic") {
      const style = ensureElement("style");
      style.textContent = OPEN_DYSLEXIC_FACES;
      return;
    }
    const href = GOOGLE_FONTS[font];
    if (!href) {
      clearReadingFontStylesheet();
      return;
    }
    const link = ensureElement("link");
    if (link.href !== href) link.href = href;
  }
  function clearReadingFontStylesheet() {
    fontElement?.remove();
    fontElement = null;
  }
  var FONT_STYLESHEET_ID, GOOGLE_FONTS, OPEN_DYSLEXIC_FACES, fontElement;
  var init_fonts = __esm({
    "src/styles/fonts.ts"() {
      "use strict";
      FONT_STYLESHEET_ID = "a11y-reading-fonts";
      GOOGLE_FONTS = {
        atkinson: "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap",
        lexend: "https://fonts.googleapis.com/css2?family=Lexend:wght@400;700&display=swap"
      };
      OPEN_DYSLEXIC_FACES = `
  @font-face {
    font-family: "OpenDyslexic";
    src: url("https://raw.githubusercontent.com/antijingoist/opendyslexic/master/compiled/OpenDyslexic-Regular.woff2") format("woff2");
    font-style: normal;
    font-weight: 400;
    font-display: swap;
  }
  @font-face {
    font-family: "OpenDyslexic";
    src: url("https://raw.githubusercontent.com/antijingoist/opendyslexic/master/compiled/OpenDyslexic-Bold.woff2") format("woff2");
    font-style: normal;
    font-weight: 700;
    font-display: swap;
  }
`;
      fontElement = null;
    }
  });

  // src/features/text-adjustments.ts
  function createGlobalStyles(getState2, t2, motion) {
    const contrast = createContrastAdjustments(getState2);
    const originalTextStyles = /* @__PURE__ */ new Map();
    let styleElement = null;
    function restoreTextStyles() {
      originalTextStyles.forEach((original, element) => {
        ["font-size", "line-height", "letter-spacing"].forEach((property) => {
          const value = original.inline[property];
          if (value) element.style.setProperty(property, value, original.priority[property]);
          else element.style.removeProperty(property);
        });
      });
      originalTextStyles.clear();
    }
    function applyTextAdjustments() {
      const state2 = getState2();
      const active = state2.textSize !== 100 || state2.lineHeight !== 100 || state2.letterSpacing !== 100;
      if (!active) {
        restoreTextStyles();
        return;
      }
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const element = node.parentElement;
          if (!node.nodeValue?.trim() || !element || element.closest(`#${CONFIG.widgetId}, script, style, noscript`)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const textElements = /* @__PURE__ */ new Set();
      while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        if (parent instanceof HTMLElement) textElements.add(parent);
      }
      textElements.forEach((element) => {
        if (originalTextStyles.has(element)) return;
        const computed = getComputedStyle(element);
        const fontSize = parseFloat(computed.fontSize) || 16;
        const lineHeight = computed.lineHeight === "normal" ? fontSize * 1.5 : parseFloat(computed.lineHeight);
        const letterSpacing = computed.letterSpacing === "normal" ? 0 : parseFloat(computed.letterSpacing);
        originalTextStyles.set(element, {
          fontSize,
          lineHeight: Number.isFinite(lineHeight) ? lineHeight : fontSize * 1.5,
          letterSpacing: Number.isFinite(letterSpacing) ? letterSpacing : 0,
          inline: {
            "font-size": element.style.getPropertyValue("font-size"),
            "line-height": element.style.getPropertyValue("line-height"),
            "letter-spacing": element.style.getPropertyValue("letter-spacing")
          },
          priority: {
            "font-size": element.style.getPropertyPriority("font-size"),
            "line-height": element.style.getPropertyPriority("line-height"),
            "letter-spacing": element.style.getPropertyPriority("letter-spacing")
          }
        });
      });
      originalTextStyles.forEach((original, element) => {
        element.style.setProperty(
          "font-size",
          `${original.fontSize * state2.textSize / 100}px`,
          "important"
        );
        if (state2.lineHeight === 100) {
          const value = original.inline["line-height"];
          if (value) element.style.setProperty("line-height", value, original.priority["line-height"]);
          else element.style.removeProperty("line-height");
        } else {
          element.style.setProperty(
            "line-height",
            `${original.lineHeight * state2.lineHeight / 100}px`,
            "important"
          );
        }
        if (state2.letterSpacing === 100) {
          const value = original.inline["letter-spacing"];
          if (value) {
            element.style.setProperty("letter-spacing", value, original.priority["letter-spacing"]);
          } else {
            element.style.removeProperty("letter-spacing");
          }
        } else {
          const spacing = original.letterSpacing + (state2.letterSpacing / 100 - 1) * 0.2 * original.fontSize;
          element.style.setProperty("letter-spacing", `${spacing}px`, "important");
        }
      });
    }
    function ensureStyleElement() {
      if (!styleElement) {
        styleElement = document.createElement("style");
        styleElement.id = "a11y-global-styles";
        document.head.appendChild(styleElement);
      }
      return styleElement;
    }
    function apply() {
      const state2 = getState2();
      ensureStyleElement().textContent = buildGlobalCSS(state2, t2);
      updateReadingFontStylesheet(state2.readingFont);
      applyTextAdjustments();
      const htmlRoot = document.documentElement;
      htmlRoot.classList.toggle(
        "a11y-active",
        state2.textSize !== 100 || state2.lineHeight !== 100 || state2.letterSpacing !== 100
      );
      document.body.classList.remove(...PROFILE_CLASSES);
      if (state2.profile) document.body.classList.add(`a11y-profile-${state2.profile}`);
      htmlRoot.classList.remove(...CONTRAST_CLASSES);
      htmlRoot.classList.add(`a11y-contrast-${state2.contrast}`);
      htmlRoot.classList.toggle("a11y-link-highlight", !!state2.linkHighlight);
      htmlRoot.classList.toggle("a11y-grayscale", !!state2.grayscale);
      htmlRoot.classList.toggle(
        "a11y-page-filter",
        state2.profile === "vision" || state2.grayscale || ["soft", "sepia", "dark"].includes(state2.colorTheme) || state2.reducedSaturation
      );
      contrast.apply();
      document.body.classList.remove("a11y-align-left", "a11y-align-center");
      if (state2.textAlign !== "standard") {
        document.body.classList.add(`a11y-align-${state2.textAlign}`);
      }
      document.body.classList.toggle("a11y-heading-highlight", !!state2.headingHighlight);
      document.body.classList.toggle("a11y-focus-mode", !!state2.focusMode);
      document.body.classList.toggle("a11y-reduce-distractions", !!state2.reduceDistractions);
      document.body.classList.toggle("a11y-hide-distractions", !!state2.hideDistractions);
      document.body.classList.toggle("a11y-bionic", !!state2.bionicReading);
      document.body.classList.toggle("a11y-limit-width", !!state2.constrainLineWidth);
      document.body.classList.toggle("a11y-highlight-paragraph", !!state2.highlightParagraph);
      document.body.classList.toggle("a11y-font-atkinson", state2.readingFont === "atkinson");
      document.body.classList.toggle("a11y-font-lexend", state2.readingFont === "lexend");
      document.body.classList.toggle("a11y-font-opendyslexic", state2.readingFont === "opendyslexic");
      document.body.classList.toggle("a11y-word-spacing", state2.wordSpacing !== 100);
      document.body.classList.toggle("a11y-background-cream", state2.colorTheme === "cream");
      document.body.classList.toggle("a11y-background-lightblue", state2.colorTheme === "lightblue");
      document.body.classList.toggle("a11y-collapse-long", !!state2.collapseLongParagraphs);
      htmlRoot.classList.remove("a11y-large-cursor");
      motion.applyGlobal();
    }
    function clear() {
      contrast.restore();
      restoreTextStyles();
      styleElement?.remove();
      styleElement = null;
      clearReadingFontStylesheet();
      motion.restore();
      document.documentElement.classList.remove(...ALL_GLOBAL_CLASSES);
      document.body.classList.remove(...ALL_GLOBAL_CLASSES);
      document.documentElement.classList.remove("a11y-large-cursor");
    }
    return { apply, clear };
  }
  var PROFILE_CLASSES, CONTRAST_CLASSES, ALL_GLOBAL_CLASSES;
  var init_text_adjustments = __esm({
    "src/features/text-adjustments.ts"() {
      "use strict";
      init_config();
      init_contrast();
      init_global();
      init_fonts();
      PROFILE_CLASSES = [
        "a11y-profile-vision",
        "a11y-profile-dyslexie",
        "a11y-profile-adhs",
        "a11y-profile-motor",
        "a11y-profile-kognitiv",
        "a11y-profile-epilepsie"
      ];
      CONTRAST_CLASSES = [
        "a11y-contrast-normal",
        "a11y-contrast-dark",
        "a11y-contrast-light",
        "a11y-contrast-high"
      ];
      ALL_GLOBAL_CLASSES = [
        ...PROFILE_CLASSES,
        ...CONTRAST_CLASSES,
        "a11y-active",
        "a11y-link-highlight",
        "a11y-heading-highlight",
        "a11y-focus-mode",
        "a11y-grayscale",
        "a11y-page-filter",
        "a11y-reduce-distractions",
        "a11y-hide-distractions",
        "a11y-bionic",
        "a11y-limit-width",
        "a11y-highlight-paragraph",
        "a11y-font-atkinson",
        "a11y-font-lexend",
        "a11y-font-opendyslexic",
        "a11y-word-spacing",
        "a11y-background-cream",
        "a11y-background-lightblue",
        "a11y-collapse-long",
        "a11y-align-left",
        "a11y-align-center"
      ];
    }
  });

  // src/i18n/de.json
  var de_default;
  var init_de = __esm({
    "src/i18n/de.json"() {
      de_default = {
        openSettings: "Barrierefreiheits-Einstellungen öffnen",
        closeSettings: "Barrierefreiheits-Einstellungen schließen",
        settingsDialog: "Barrierefreiheits-Einstellungen",
        widgetTitle: "Barrierefreiheits-Widget",
        settings: "Einstellungen",
        closePanel: "Panel schließen",
        close: "Schließen",
        settingsCategories: "Einstellungs-Kategorien",
        profiles: "Profile",
        display: "Darstellung",
        readingAids: "Lesehilfen",
        presets: "Vorlagen",
        language: "Sprache",
        widgetAppearance: "Darstellung des Widgets",
        cognitiveSettings: "Kognitive Einstellungen",
        automatic: "Automatisch",
        german: "Deutsch",
        english: "English",
        visualImpairment: "Sehbehinderung",
        enableVisualProfile: "Profil Sehbehinderung aktivieren",
        dyslexia: "Dyslexie",
        enableDyslexiaProfile: "Profil Dyslexie aktivieren",
        adhdMode: "ADHS-Modus",
        enableAdhdMode: "ADHS-Modus aktivieren",
        motorSkills: "Motorik",
        enableMotorProfile: "Profil Motorik aktivieren",
        cognitive: "Kognitiv",
        enableCognitiveProfile: "Profil Kognitiv aktivieren",
        epilepsy: "Epilepsie",
        enableEpilepsyProfile: "Profil Epilepsie aktivieren",
        contrast: "Kontrast",
        normal: "Normal",
        dark: "Dunkel",
        light: "Hell",
        highContrast: "Hoher Kontrast",
        textSize: "Textgröße",
        decreaseTextSize: "Textgröße verkleinern",
        increaseTextSize: "Textgröße vergrößern",
        resetTextSize: "Textgröße zurücksetzen",
        reset: "Zurücksetzen",
        lineHeight: "Zeilenabstand",
        decreaseLineHeight: "Zeilenabstand verkleinern",
        increaseLineHeight: "Zeilenabstand vergrößern",
        resetLineHeight: "Zeilenabstand zurücksetzen",
        letterSpacing: "Buchstabenabstand",
        decreaseLetterSpacing: "Buchstabenabstand verkleinern",
        increaseLetterSpacing: "Buchstabenabstand vergrößern",
        resetLetterSpacing: "Buchstabenabstand zurücksetzen",
        textAlign: "Textausrichtung",
        default: "Standard",
        left: "Links",
        centered: "Zentriert",
        generalReadingAids: "Allgemeine Lesehilfen",
        readingProgress: "Lesefortschritt",
        showReadingProgress: "Lesefortschritt anzeigen",
        showReadingTime: "Lesezeit anzeigen",
        showEstimatedReadingTime: "Geschätzte Lesezeit anzeigen",
        estimatedReadingTime: "Geschätzte Lesezeit",
        calculating: "Wird berechnet",
        readingRuler: "Leselineal",
        enableReadingRuler: "Leselineal aktivieren",
        rulerMovement: "Bewegung der Leseleiste",
        snapToLines: "Zeilenweise einrasten",
        followPointer: "Mauszeiger folgen",
        highlightLinks: "Links hervorheben",
        highlightLinksDescription: "Hebt Links farblich und durch eine stärkere Schrift hervor.",
        markHeadings: "Überschriften markieren",
        highlightHeadings: "Überschriften hervorheben",
        grayscale: "Graustufen",
        enableGrayscale: "Graustufen aktivieren",
        readingMagnifier: "Leselupe",
        enableReadingMagnifier: "Leselupe aktivieren",
        readAloud: "Vorlesen",
        readAloudSelection: "Markierten Text oder Abschnitt vorlesen",
        pauseReading: "Vorlesen pausieren",
        pause: "Pause",
        stopReading: "Vorlesen beenden",
        stop: "Stopp",
        speechRate: "Sprechtempo",
        fontSize: "Schriftgröße",
        fontSizeVisual: "Schriftgröße für Sehbehinderung",
        lineHeightVisual: "Zeilenabstand für Sehbehinderung",
        letterSpacingVisual: "Buchstabenabstand für Sehbehinderung",
        readingFont: "Leseschrift",
        readingFontCognitive: "Leseschrift für kognitive Unterstützung",
        lineHeightCognitive: "Zeilenabstand für kognitive Unterstützung",
        letterSpacingCognitive: "Buchstabenabstand für kognitive Unterstützung",
        wordSpacingCognitive: "Wortabstand für kognitive Unterstützung",
        fontSizeCognitive: "Schriftgröße für kognitive Unterstützung",
        limitTextWidthCognitive: "Textbreite für kognitive Unterstützung begrenzen",
        stopAnimationsCognitive: "Animationen und Autoplay für kognitive Unterstützung stoppen",
        textAlignCognitive: "Textausrichtung für kognitive Unterstützung",
        readingFontVisual: "Leseschrift für Sehbehinderung",
        dyslexiaFont: "Dyslexie-Leseschrift",
        system: "System",
        wordSpacing: "Wortabstand",
        limitLongLines: "Lange Textzeilen begrenzen",
        backgroundColor: "Hintergrundfarbe",
        cream: "Creme",
        lightBlue: "Hellblau",
        dyslexiaSettings: "Dyslexie-Einstellungen",
        orientation: "Orientierung",
        focusMask: "Fokusmaske",
        enableFocusMask: "Fokusmaske aktivieren",
        maskHeight: "Höhe der Lesemaske",
        distractions: "Ablenkungen",
        stopAnimations: "Animationen und Autoplay stoppen",
        hideBanners: "Banner und Seitenleisten ausblenden",
        reading: "Lesen",
        bionicReading: "Bionic Reading",
        enableBionicReading: "Bionic Reading aktivieren",
        limitWidth60: "Textbreite auf 60 Zeichen begrenzen",
        limitTextWidth: "Textbreite begrenzen",
        highlightCurrentParagraph: "Aktuellen Absatz hervorheben",
        highlightSentenceWhileReading: "Satz beim Vorlesen hervorheben",
        highlightSentence: "Satz hervorheben",
        readingTimeAndTimer: "Lesezeit und Fokus-Timer",
        enableFocusTimer: "Fokus-Timer einschalten",
        focusMinutes: "Fokus (Min.)",
        breakMinutes: "Pause (Min.)",
        focusDuration: "Fokusdauer in Minuten",
        breakDuration: "Pausendauer in Minuten",
        start: "Start",
        closeNotice: "Hinweis schließen",
        timerTone: "Sanften Ton am Timerende",
        enableTimerTone: "Timer-Ton aktivieren",
        summaryStructure: "Kurzfassung und Struktur",
        showOutline: "Inhaltsverzeichnis anzeigen",
        collapsibleParagraphs: "Lange Absätze einklappbar machen",
        calmAppearance: "Ruhige Darstellung",
        colorScheme: "Farbschema",
        muted: "Gedämpft",
        sepia: "Sepia",
        reduceSaturation: "Farbsättigung reduzieren",
        calmNotices: "Hinweise dezent anzeigen",
        enableCalmNotices: "Dezente Hinweise aktivieren",
        resetEverything: "Alles zurücksetzen",
        magnifierTitle: "Ausschnitt unter dem Zeiger · 2×",
        readingProgressLabel: "Lesefortschritt 0%",
        readingProgressPercentLabel: "Lesefortschritt {percent}%",
        readingProgressPercentAria: "{percent} Prozent",
        saved: "Gespeichert",
        saveFailed: "Speichern nicht möglich",
        speechUnsupported: "Vorlesen wird von diesem Browser nicht unterstützt.",
        speechResumed: "Vorlesen fortgesetzt.",
        noReadableText: "Kein lesbarer Text gefunden.",
        speechFinished: "Vorlesen beendet.",
        speechStartFailed: "Vorlesen konnte nicht gestartet werden.",
        speechRunning: "Vorlesen läuft.",
        speechPaused: "Vorlesen pausiert.",
        speechStopped: "Vorlesen gestoppt.",
        focusFinished: "Fokuszeit beendet. Zeit für eine Pause.",
        breakFinished: "Pause beendet. Du kannst weiterarbeiten.",
        focus: "Fokus",
        break: "Pause",
        showMore: "Mehr anzeigen",
        showLess: "Weniger anzeigen",
        fontAtkinson: "Atkinson Hyperlegible",
        fontLexend: "Lexend",
        fontOpenDyslexic: "OpenDyslexic",
        visualHighlightLinks: "Links für Sehbehinderung hervorheben",
        visualHighlightHeadings: "Überschriften für Sehbehinderung hervorheben",
        visualLimitLines: "Lange Textzeilen für Sehbehinderung begrenzen",
        visualGrayscale: "Graustufen für Sehbehinderung aktivieren",
        readingTimeApprox: "ca. {minutes} Min."
      };
    }
  });

  // src/i18n/en.json
  var en_default;
  var init_en = __esm({
    "src/i18n/en.json"() {
      en_default = {
        openSettings: "Open accessibility settings",
        closeSettings: "Close accessibility settings",
        settingsDialog: "Accessibility settings",
        widgetTitle: "Accessibility widget",
        settings: "Settings",
        closePanel: "Close panel",
        close: "Close",
        settingsCategories: "Settings categories",
        profiles: "Profiles",
        display: "Display",
        readingAids: "Reading aids",
        presets: "Presets",
        language: "Language",
        widgetAppearance: "Widget appearance",
        cognitiveSettings: "Cognitive settings",
        automatic: "Automatic",
        german: "German",
        english: "English",
        visualImpairment: "Visual impairment",
        enableVisualProfile: "Enable visual impairment profile",
        dyslexia: "Dyslexia",
        enableDyslexiaProfile: "Enable dyslexia profile",
        adhdMode: "ADHD mode",
        enableAdhdMode: "Enable ADHD mode",
        motorSkills: "Motor skills",
        enableMotorProfile: "Enable motor skills profile",
        cognitive: "Cognitive",
        enableCognitiveProfile: "Enable cognitive profile",
        epilepsy: "Epilepsy",
        enableEpilepsyProfile: "Enable epilepsy profile",
        contrast: "Contrast",
        normal: "Normal",
        dark: "Dark",
        light: "Light",
        highContrast: "High contrast",
        textSize: "Text size",
        decreaseTextSize: "Decrease text size",
        increaseTextSize: "Increase text size",
        resetTextSize: "Reset text size",
        reset: "Reset",
        lineHeight: "Line height",
        decreaseLineHeight: "Decrease line height",
        increaseLineHeight: "Increase line height",
        resetLineHeight: "Reset line height",
        letterSpacing: "Letter spacing",
        decreaseLetterSpacing: "Decrease letter spacing",
        increaseLetterSpacing: "Increase letter spacing",
        resetLetterSpacing: "Reset letter spacing",
        textAlign: "Text alignment",
        default: "Default",
        left: "Left",
        centered: "Centered",
        generalReadingAids: "General reading aids",
        readingProgress: "Reading progress",
        showReadingProgress: "Show reading progress",
        showReadingTime: "Show reading time",
        showEstimatedReadingTime: "Show estimated reading time",
        estimatedReadingTime: "Estimated reading time",
        calculating: "Calculating",
        readingRuler: "Reading ruler",
        enableReadingRuler: "Enable reading ruler",
        rulerMovement: "Reading ruler movement",
        snapToLines: "Snap to lines",
        followPointer: "Follow pointer",
        highlightLinks: "Highlight links",
        highlightLinksDescription: "Highlights links with color and stronger text.",
        markHeadings: "Mark headings",
        highlightHeadings: "Highlight headings",
        grayscale: "Grayscale",
        enableGrayscale: "Enable grayscale",
        readingMagnifier: "Reading magnifier",
        enableReadingMagnifier: "Enable reading magnifier",
        readAloud: "Read aloud",
        readAloudSelection: "Read aloud selected text or section",
        pauseReading: "Pause reading",
        pause: "Pause",
        stopReading: "Stop reading",
        stop: "Stop",
        speechRate: "Speech rate",
        fontSize: "Font size",
        fontSizeVisual: "Font size for visual impairment",
        lineHeightVisual: "Line height for visual impairment",
        letterSpacingVisual: "Letter spacing for visual impairment",
        readingFont: "Reading font",
        readingFontCognitive: "Reading font for cognitive support",
        lineHeightCognitive: "Line height for cognitive support",
        letterSpacingCognitive: "Letter spacing for cognitive support",
        wordSpacingCognitive: "Word spacing for cognitive support",
        fontSizeCognitive: "Font size for cognitive support",
        limitTextWidthCognitive: "Limit text width for cognitive support",
        stopAnimationsCognitive: "Stop animations and autoplay for cognitive support",
        textAlignCognitive: "Text alignment for cognitive support",
        readingFontVisual: "Reading font for visual impairment",
        dyslexiaFont: "Dyslexia reading font",
        system: "System",
        wordSpacing: "Word spacing",
        limitLongLines: "Limit long text lines",
        backgroundColor: "Background color",
        cream: "Cream",
        lightBlue: "Light blue",
        dyslexiaSettings: "Dyslexia settings",
        orientation: "Orientation",
        focusMask: "Focus mask",
        enableFocusMask: "Enable focus mask",
        maskHeight: "Focus mask height",
        distractions: "Distractions",
        stopAnimations: "Stop animations and autoplay",
        hideBanners: "Hide banners and sidebars",
        reading: "Reading",
        bionicReading: "Bionic Reading",
        enableBionicReading: "Enable Bionic Reading",
        limitWidth60: "Limit text width to 60 characters",
        limitTextWidth: "Limit text width",
        highlightCurrentParagraph: "Highlight current paragraph",
        highlightSentenceWhileReading: "Highlight sentence while reading",
        highlightSentence: "Highlight sentence",
        readingTimeAndTimer: "Reading time and focus timer",
        enableFocusTimer: "Enable focus timer",
        focusMinutes: "Focus (min)",
        breakMinutes: "Break (min)",
        focusDuration: "Focus duration in minutes",
        breakDuration: "Break duration in minutes",
        start: "Start",
        closeNotice: "Close notice",
        timerTone: "Play a gentle sound when timer ends",
        enableTimerTone: "Enable timer sound",
        summaryStructure: "Summary and structure",
        showOutline: "Show table of contents",
        collapsibleParagraphs: "Make long paragraphs collapsible",
        calmAppearance: "Calm appearance",
        colorScheme: "Color scheme",
        muted: "Muted",
        sepia: "Sepia",
        reduceSaturation: "Reduce color saturation",
        calmNotices: "Show notices discreetly",
        enableCalmNotices: "Enable discreet notices",
        resetEverything: "Reset everything",
        magnifierTitle: "Section beneath pointer · 2×",
        readingProgressLabel: "Reading progress 0%",
        readingProgressPercentLabel: "Reading progress {percent}%",
        readingProgressPercentAria: "{percent} percent",
        saved: "Saved",
        saveFailed: "Unable to save",
        speechUnsupported: "Reading aloud is not supported by this browser.",
        speechResumed: "Reading resumed.",
        noReadableText: "No readable text found.",
        speechFinished: "Reading finished.",
        speechStartFailed: "Reading could not be started.",
        speechRunning: "Reading is in progress.",
        speechPaused: "Reading paused.",
        speechStopped: "Reading stopped.",
        focusFinished: "Focus time finished. Time for a break.",
        breakFinished: "Break finished. You can continue working.",
        focus: "Focus",
        break: "Break",
        showMore: "Show more",
        showLess: "Show less",
        fontAtkinson: "Atkinson Hyperlegible",
        fontLexend: "Lexend",
        fontOpenDyslexic: "OpenDyslexic",
        visualHighlightLinks: "Highlight links for visual impairment",
        visualHighlightHeadings: "Highlight headings for visual impairment",
        visualLimitLines: "Limit long text lines for visual impairment",
        visualGrayscale: "Enable grayscale for visual impairment",
        readingTimeApprox: "approx. {minutes} min"
      };
    }
  });

  // src/i18n/index.ts
  function isTranslationKey(value) {
    return typeof value === "string" && Object.prototype.hasOwnProperty.call(de_default, value);
  }
  function t(key, params, language) {
    const dictionary = language ? dictionaries[language] : void 0;
    const template = dictionary?.[key] ?? dictionaries.de[key] ?? String(key);
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (match, name) => {
      const value = params[name];
      return value === void 0 ? match : String(value);
    });
  }
  function applyTranslations(root, language) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (isTranslationKey(key)) element.textContent = t(key, void 0, language);
    });
    attributeBindings.forEach(([dataAttribute, domAttribute]) => {
      root.querySelectorAll(`[${dataAttribute}]`).forEach((element) => {
        const key = element.getAttribute(dataAttribute);
        if (key !== null && isTranslationKey(key)) {
          element.setAttribute(domAttribute, t(key, void 0, language));
        }
      });
    });
  }
  var dictionaries, attributeBindings;
  var init_i18n = __esm({
    "src/i18n/index.ts"() {
      "use strict";
      init_de();
      init_en();
      dictionaries = { de: de_default, en: en_default };
      attributeBindings = [
        ["data-i18n-label", "aria-label"],
        ["data-i18n-title", "title"],
        ["data-i18n-valuetext", "aria-valuetext"]
      ];
    }
  });

  // src/features/bionic-reading.ts
  function createBionicReading() {
    const originals = /* @__PURE__ */ new Map();
    function apply(root) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!node.nodeValue?.trim() || !parent || parent.closest(
            `#${CONFIG.widgetId}, script, style, noscript, .a11y-bionic-word, [aria-hidden="true"]`
          )) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const textNodes = [];
      while (walker.nextNode()) {
        if (walker.currentNode instanceof Text) textNodes.push(walker.currentNode);
      }
      textNodes.forEach((textNode) => {
        const parts = textNode.nodeValue?.match(/\s+|[^\s]+/g);
        if (!parts || !textNode.parentNode) return;
        const container = document.createElement("span");
        container.className = "a11y-bionic-word";
        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            container.appendChild(document.createTextNode(part));
            return;
          }
          const boldLength = Math.max(1, Math.ceil(part.length * 0.4));
          const bold = document.createElement("strong");
          bold.textContent = part.slice(0, boldLength);
          container.append(bold, document.createTextNode(part.slice(boldLength)));
        });
        originals.set(container, textNode);
        textNode.replaceWith(container);
      });
    }
    function restore() {
      originals.forEach((original, container) => {
        if (container.parentNode) container.replaceWith(original);
      });
      originals.clear();
    }
    return { apply, restore };
  }
  var init_bionic_reading = __esm({
    "src/features/bionic-reading.ts"() {
      "use strict";
      init_config();
    }
  });

  // src/features/page-outline.ts
  function elementsMatching(root, selector) {
    const elements = [];
    if (root instanceof Element && root.matches(selector)) elements.push(root);
    const parent = root;
    if (typeof parent.querySelectorAll === "function") {
      elements.push(...parent.querySelectorAll(selector));
    }
    return elements;
  }
  function createPageOutline(outline, getState2, motion) {
    const generatedHeadingIds = /* @__PURE__ */ new Map();
    function update() {
      outline.replaceChildren();
      outline.hidden = !getState2().summaryMode;
      if (!getState2().summaryMode) {
        generatedHeadingIds.forEach((originalId, heading) => {
          if (originalId === null && heading.id.startsWith("a11y-heading-")) {
            heading.removeAttribute("id");
          }
        });
        generatedHeadingIds.clear();
        return;
      }
      const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6")).filter(
        (heading) => !heading.closest(`#${CONFIG.widgetId}`) && heading.textContent?.trim()
      );
      headings.forEach((heading, index) => {
        if (!heading.id) {
          let id = `a11y-heading-${index + 1}`;
          while (document.getElementById(id)) id += "-x";
          generatedHeadingIds.set(heading, null);
          heading.id = id;
        }
        const link = document.createElement("a");
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.textContent = heading.textContent?.trim() ?? "";
        link.style.paddingInlineStart = `${(Number(heading.tagName.slice(1)) - 1) * 10}px`;
        link.addEventListener("click", (event) => {
          event.preventDefault();
          heading.scrollIntoView({
            behavior: motion.shouldReduceMotion() ? "auto" : "smooth",
            block: "start"
          });
        });
        outline.appendChild(link);
      });
    }
    return { update };
  }
  function createCollapsibleParagraphs(getState2) {
    const originals = /* @__PURE__ */ new Map();
    function restore() {
      originals.forEach((original, paragraph) => {
        paragraph.classList.remove("a11y-collapsible");
        if (original.role === null) paragraph.removeAttribute("role");
        else paragraph.setAttribute("role", original.role);
        if (original.tabIndex === null) paragraph.removeAttribute("tabindex");
        else paragraph.setAttribute("tabindex", original.tabIndex);
        if (original.expanded === null) paragraph.removeAttribute("aria-expanded");
        else paragraph.setAttribute("aria-expanded", original.expanded);
      });
      originals.clear();
    }
    function update(root = document.body) {
      if (!getState2().collapseLongParagraphs) {
        restore();
        return;
      }
      elementsMatching(root, "p").forEach((paragraph) => {
        if (paragraph.closest(`#${CONFIG.widgetId}`) || originals.has(paragraph)) return;
        if (paragraph.querySelector("a, button, input, select, textarea, [tabindex]")) return;
        if ((paragraph.textContent?.trim().split(/\s+/).length ?? 0) < 90) return;
        originals.set(paragraph, {
          role: paragraph.getAttribute("role"),
          tabIndex: paragraph.getAttribute("tabindex"),
          expanded: paragraph.getAttribute("aria-expanded")
        });
        paragraph.classList.add("a11y-collapsible");
        paragraph.setAttribute("role", "button");
        if (!paragraph.hasAttribute("tabindex")) paragraph.setAttribute("tabindex", "0");
        paragraph.setAttribute("aria-expanded", "false");
      });
    }
    function toggle(paragraph) {
      if (!paragraph || !paragraph.classList.contains("a11y-collapsible")) return;
      const expanded = paragraph.getAttribute("aria-expanded") === "true";
      paragraph.setAttribute("aria-expanded", String(!expanded));
    }
    return { update, restore, toggle };
  }
  var init_page_outline = __esm({
    "src/features/page-outline.ts"() {
      "use strict";
      init_config();
    }
  });

  // src/features/dynamic-content.ts
  function createDynamicContent({
    getState: getState2,
    motion,
    bionic,
    collapsible,
    outline,
    readingTime
  }) {
    let bionicActive = false;
    let distractionsPaused = false;
    let summaryActive = false;
    let observer = null;
    let currentParagraph = null;
    function updateParagraphHighlight(target) {
      const state2 = getState2();
      if (!state2.highlightParagraph || !(target instanceof Element)) {
        currentParagraph?.removeAttribute("data-a11y-current-paragraph");
        currentParagraph = null;
        return;
      }
      const next = target.closest(CONFIG.textSelectors);
      if (!next || next.closest(`#${CONFIG.widgetId}`) || next === currentParagraph) return;
      currentParagraph?.removeAttribute("data-a11y-current-paragraph");
      currentParagraph = next;
      currentParagraph.setAttribute("data-a11y-current-paragraph", "true");
    }
    function update() {
      const state2 = getState2();
      if (state2.bionicReading && !bionicActive) {
        bionic.apply(document.body);
        bionicActive = true;
      } else if (!state2.bionicReading && bionicActive) {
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
      const shouldObserve = state2.bionicReading || reduceMotion || state2.readingTime || state2.collapseLongParagraphs || state2.summaryMode;
      if (shouldObserve && !observer) {
        observer = new MutationObserver((records) => {
          records.forEach(
            (record) => record.addedNodes.forEach((node) => {
              if (node.nodeType !== Node.ELEMENT_NODE) return;
              if (getState2().bionicReading) bionic.apply(node);
              if (motion.shouldReduceMotion()) {
                motion.pauseWithin(node);
                motion.pauseAnimationsWithin(node);
              }
              if (getState2().collapseLongParagraphs) collapsible.update(node);
            })
          );
          if (getState2().summaryMode) outline.update();
          readingTime.schedule();
        });
        observer.observe(document.body, { childList: true, subtree: true });
      } else if (!shouldObserve && observer) {
        observer.disconnect();
        observer = null;
      }
      collapsible.update(document.body);
      if (state2.summaryMode !== summaryActive) {
        summaryActive = state2.summaryMode;
        outline.update();
      }
      if (!state2.highlightParagraph && currentParagraph) {
        currentParagraph.removeAttribute("data-a11y-current-paragraph");
        currentParagraph = null;
      }
    }
    return {
      update,
      updateParagraphHighlight,
      getCurrentParagraph: () => currentParagraph
    };
  }
  var init_dynamic_content = __esm({
    "src/features/dynamic-content.ts"() {
      "use strict";
      init_config();
    }
  });

  // src/features/focus-mode.ts
  function createFocusMode(overlay) {
    function clear() {
      overlay.classList.remove("visible");
      overlay.style.removeProperty("--focus-mask-top");
      overlay.style.removeProperty("--focus-mask-bottom");
    }
    function update(top, height) {
      overlay.style.setProperty("--focus-mask-top", `${top}px`);
      overlay.style.setProperty("--focus-mask-bottom", `${top + height}px`);
      overlay.classList.add("visible");
    }
    return { update, clear };
  }
  var init_focus_mode = __esm({
    "src/features/focus-mode.ts"() {
      "use strict";
    }
  });

  // src/features/pomodoro.ts
  function formatTimer(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remainder = Math.max(0, seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainder}`;
  }
  function createPomodoro(elements, getState2, t2) {
    let interval = null;
    let deadline = 0;
    let remaining = getState2().pomodoroMinutes * 60;
    let phase = "focus";
    let noticeKey = null;
    function updateDisplay() {
      elements.status.textContent = `${formatTimer(remaining)} ${t2(phase)}`;
    }
    function playTone() {
      if (!getState2().timerSound) return;
      const audioWindow = window;
      const AudioContextClass = window.AudioContext || audioWindow.webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.04, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(1e-3, context.currentTime + 0.35);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.35);
      oscillator.onended = () => void context.close();
    }
    function showNotice(key) {
      noticeKey = key;
      elements.noticeText.textContent = t2(key);
      elements.notice.hidden = false;
      elements.notice.classList.toggle("assertive", !getState2().calmNotifications);
      elements.notice.setAttribute(
        "aria-live",
        getState2().calmNotifications ? "polite" : "assertive"
      );
      playTone();
    }
    function start() {
      if (!getState2().pomodoroEnabled || interval) return;
      if (remaining <= 0) {
        remaining = (phase === "focus" ? getState2().pomodoroMinutes : getState2().breakMinutes) * 60;
      }
      deadline = Date.now() + remaining * 1e3;
      interval = window.setInterval(() => {
        remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1e3));
        updateDisplay();
        if (remaining === 0) {
          const currentInterval = interval;
          if (currentInterval !== null) window.clearInterval(currentInterval);
          interval = null;
          showNotice(phase === "focus" ? "focusFinished" : "breakFinished");
          phase = phase === "focus" ? "break" : "focus";
        }
      }, 1e3);
    }
    function pause() {
      if (!interval) return;
      remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1e3));
      window.clearInterval(interval);
      interval = null;
      updateDisplay();
    }
    function reset() {
      if (interval) window.clearInterval(interval);
      interval = null;
      phase = "focus";
      remaining = getState2().pomodoroMinutes * 60;
      noticeKey = null;
      elements.notice.hidden = true;
      updateDisplay();
    }
    function sync() {
      elements.controls.hidden = !getState2().pomodoroEnabled;
      if (!getState2().pomodoroEnabled && interval) pause();
      updateDisplay();
    }
    return {
      start,
      pause,
      reset,
      sync,
      updateDisplay,
      hideNotice: () => {
        noticeKey = null;
        elements.notice.hidden = true;
      },
      refreshText: () => {
        updateDisplay();
        if (!elements.notice.hidden && noticeKey) elements.noticeText.textContent = t2(noticeKey);
      },
      resetAfterSettingsChange: () => {
        if (!interval && phase === "focus") {
          remaining = getState2().pomodoroMinutes * 60;
          updateDisplay();
        }
      }
    };
  }
  var init_pomodoro = __esm({
    "src/features/pomodoro.ts"() {
      "use strict";
    }
  });

  // src/features/reading-magnifier.ts
  function createReadingMagnifier(container, viewport, content, getState2) {
    let source = null;
    let clone = null;
    function clear() {
      container.classList.remove("visible");
      source = null;
      clone = null;
      content.replaceChildren();
    }
    function copyComputedStyles(original, copy) {
      const computed = getComputedStyle(original);
      for (let index = 0; index < computed.length; index += 1) {
        const property = computed[index];
        copy.style.setProperty(
          property,
          computed.getPropertyValue(property),
          "important"
        );
      }
      Array.from(original.children).forEach((child, index) => {
        const childCopy = copy.children[index];
        if (childCopy) copyComputedStyles(child, childCopy);
      });
    }
    function update(x, y) {
      if (!getState2().readingMagnifier) return;
      const target = document.elementFromPoint(x, y);
      if (!target || target.closest(`#${CONFIG.widgetId}, script, style, noscript, iframe, video, audio`)) {
        clear();
        return;
      }
      const nextSource = target.closest(MAGNIFIER_SOURCE_SELECTOR) || target;
      const bounds = nextSource.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      if (nextSource !== source) {
        source = nextSource;
        clone = source.cloneNode(true);
        copyComputedStyles(source, clone);
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("inert", "");
        const cloneStyle = clone.style;
        cloneStyle.setProperty("position", "absolute", "important");
        cloneStyle.setProperty("left", "0", "important");
        cloneStyle.setProperty("top", "0", "important");
        cloneStyle.setProperty("width", `${bounds.width}px`, "important");
        cloneStyle.setProperty("height", `${bounds.height}px`, "important");
        cloneStyle.setProperty("max-width", "none", "important");
        cloneStyle.setProperty("max-height", "none", "important");
        cloneStyle.setProperty("margin", "0", "important");
        cloneStyle.setProperty("transform-origin", "top left", "important");
        content.replaceChildren(clone);
      }
      const scale = 2;
      const localX = Math.max(0, Math.min(bounds.width, x - bounds.left));
      const localY = Math.max(0, Math.min(bounds.height, y - bounds.top));
      clone?.style.setProperty("transform", `scale(${scale})`, "important");
      clone?.style.setProperty(
        "left",
        `${viewport.clientWidth / 2 - localX * scale}px`,
        "important"
      );
      clone?.style.setProperty(
        "top",
        `${viewport.clientHeight / 2 - localY * scale}px`,
        "important"
      );
      const lensLeft = Math.max(8, Math.min(window.innerWidth - 308, x + 24));
      const lensTop = Math.max(8, Math.min(window.innerHeight - 168, y + 24));
      container.style.left = `${lensLeft}px`;
      container.style.top = `${lensTop}px`;
      container.classList.add("visible");
    }
    function sync() {
      container.classList.toggle("visible", !!getState2().readingMagnifier && !!clone);
      container.setAttribute("aria-hidden", String(!getState2().readingMagnifier));
    }
    return { update, sync, clear };
  }
  var MAGNIFIER_SOURCE_SELECTOR;
  var init_reading_magnifier = __esm({
    "src/features/reading-magnifier.ts"() {
      "use strict";
      init_config();
      MAGNIFIER_SOURCE_SELECTOR = "p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, td, th, label, article, section, div";
    }
  });

  // src/features/reading-progress.ts
  function createReadingProgress(container, fill, label, getState2, t2) {
    function update() {
      container.classList.toggle("visible", !!getState2().readingProgress);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const percent = Math.round(progress * 100);
      fill.style.width = `${percent}%`;
      container.setAttribute("aria-valuenow", String(percent));
      container.setAttribute("aria-valuetext", t2("readingProgressPercentAria", { percent }));
      label.textContent = percent === 0 ? t2("readingProgressLabel") : t2("readingProgressPercentLabel", { percent });
    }
    return { update, refreshText: update };
  }
  var init_reading_progress = __esm({
    "src/features/reading-progress.ts"() {
      "use strict";
    }
  });

  // src/features/reading-ruler.ts
  function createReadingRuler(ruler, focusMode, getState2) {
    let bandHeight = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTop = 0;
    function clearBand() {
      bandHeight = 0;
      ruler.classList.remove("visible");
      ruler.style.removeProperty("height");
      ruler.style.removeProperty("top");
      focusMode.clear();
    }
    function getReadingLineRect(x, y) {
      const target = document.elementFromPoint(x, y);
      if (!target || target.closest(`#${CONFIG.widgetId}`)) return null;
      let caretRect = null;
      let textElement = null;
      if (document.caretRangeFromPoint) {
        const range = document.caretRangeFromPoint(x, y);
        if (range) {
          caretRect = range.getBoundingClientRect();
          textElement = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
        }
      } else if (document.caretPositionFromPoint) {
        const position2 = document.caretPositionFromPoint(x, y);
        if (position2) {
          const range = document.createRange();
          range.setStart(position2.offsetNode, position2.offset);
          range.collapse(true);
          caretRect = range.getBoundingClientRect();
          textElement = position2.offsetNode.nodeType === Node.ELEMENT_NODE ? position2.offsetNode : position2.offsetNode.parentElement;
        }
      }
      if (caretRect && caretRect.height && textElement) {
        const style2 = getComputedStyle(textElement);
        const lineHeight2 = parseFloat(style2.lineHeight) || parseFloat(style2.fontSize) * 1.2;
        return {
          top: caretRect.top + caretRect.height / 2 - lineHeight2 / 2,
          height: lineHeight2
        };
      }
      const bounds = target.getBoundingClientRect();
      const style = getComputedStyle(target);
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
      const lineIndex = Math.max(0, Math.floor((y - bounds.top) / lineHeight));
      return { top: bounds.top + lineIndex * lineHeight, height: lineHeight };
    }
    function position(x, y) {
      const state2 = getState2();
      if (!state2.readingRuler && !state2.focusMode) {
        clearBand();
        return;
      }
      const line = getReadingLineRect(x, y);
      if (!line) return;
      const viewportHeight = window.innerHeight;
      const bandHeightValue = line.height * state2.rulerHeight / 100;
      if (!viewportHeight || !Number.isFinite(bandHeightValue) || bandHeightValue <= 0) {
        clearBand();
        return;
      }
      const minimumBand = state2.focusMode ? 16 : 1;
      bandHeight = Math.min(Math.max(bandHeightValue, minimumBand), viewportHeight);
      const centerY = state2.rulerMovement === "snap" ? line.top + line.height / 2 : y;
      lastX = x;
      lastY = centerY;
      const top = centerY - bandHeight / 2;
      const boundedTop = Math.max(0, Math.min(viewportHeight - bandHeight, top));
      lastTop = boundedTop;
      ruler.style.height = `${bandHeight}px`;
      ruler.style.top = `${boundedTop}px`;
      ruler.classList.toggle("visible", !!state2.readingRuler || !!state2.focusMode);
      if (state2.focusMode) focusMode.update(boundedTop, bandHeight);
      else focusMode.clear();
    }
    function step(event) {
      const state2 = getState2();
      if (!state2.readingRuler && !state2.focusMode || !bandHeight) return;
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      if (event.target instanceof Element && event.target.closest(`#${CONFIG.widgetId}, input, textarea, select, [contenteditable="true"]`)) {
        return;
      }
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextY = Math.max(
        0,
        Math.min(window.innerHeight - 1, lastY + direction * bandHeight)
      );
      position(lastX, nextY);
    }
    function update() {
      const state2 = getState2();
      const rulerActive = !!state2.readingRuler || !!state2.focusMode;
      const hasBand = rulerActive && Number.isFinite(bandHeight) && bandHeight > 0;
      ruler.classList.toggle("visible", hasBand);
      if (!hasBand) {
        clearBand();
        return;
      }
      if (state2.focusMode) focusMode.update(lastTop, bandHeight);
      else focusMode.clear();
    }
    return { position, step, update, clearBand };
  }
  var init_reading_ruler = __esm({
    "src/features/reading-ruler.ts"() {
      "use strict";
      init_config();
    }
  });

  // src/features/reading-time.ts
  function createReadingTime(row, output, getState2, t2) {
    let currentScope = null;
    let frame = 0;
    function calculate(scope = null) {
      const source = scope || currentScope || document.querySelector("main, [role='main'], article") || document.body;
      const words = source.textContent?.trim().split(/\s+/).filter(Boolean).length ?? 0;
      const minutes = Math.max(1, Math.ceil(words / 200));
      output.textContent = t2("readingTimeApprox", { minutes });
    }
    function updateScope(target) {
      if (!getState2().readingTime || !(target instanceof Element)) return;
      const nextScope = target.closest("section, article, main, [role='main']");
      if (nextScope === currentScope) return;
      currentScope = nextScope;
      calculate(nextScope);
    }
    function schedule() {
      if (!getState2().readingTime || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        calculate();
      });
    }
    function sync() {
      row.hidden = !getState2().readingTime;
      if (getState2().readingTime) calculate();
    }
    return { calculate, updateScope, schedule, sync, refreshText: () => calculate() };
  }
  var init_reading_time = __esm({
    "src/features/reading-time.ts"() {
      "use strict";
    }
  });

  // src/features/text-to-speech.ts
  function createTextRange(root, start, end) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        return parent && !parent.closest(`#${CONFIG.widgetId}, script, style, noscript, [aria-hidden="true"]`) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let offset = 0;
    let startNode = null;
    let endNode = null;
    let startOffset = 0;
    let endOffset = 0;
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const nextOffset = offset + (node.nodeValue ?? "").length;
      if (!startNode && start <= nextOffset) {
        startNode = node;
        startOffset = Math.max(0, start - offset);
      }
      if (startNode && end <= nextOffset) {
        endNode = node;
        endOffset = Math.max(0, end - offset);
        break;
      }
      offset = nextOffset;
    }
    if (!startNode || !endNode) return null;
    const range = document.createRange();
    range.setStart(startNode, Math.min(startOffset, startNode.nodeValue?.length ?? 0));
    range.setEnd(endNode, Math.min(endOffset, endNode.nodeValue?.length ?? 0));
    return range;
  }
  function createTextToSpeech(status, getState2, t2, getCurrentParagraph) {
    let utterance = null;
    let speechRoot = null;
    let baseOffset = 0;
    let sentences = [];
    let statusKey = null;
    function setStatus(key) {
      statusKey = key;
      status.textContent = t2(key);
    }
    function clearHighlight() {
      const css = window.CSS;
      css?.highlights?.delete("a11y-speech");
    }
    function highlightSentence(charIndex) {
      const css = window.CSS;
      const HighlightClass = window.Highlight;
      if (!getState2().highlightSentence || baseOffset < 0 || !css?.highlights || !HighlightClass) {
        return;
      }
      const sentence = sentences.find((item) => charIndex >= item.start && charIndex <= item.end);
      if (!sentence || !speechRoot) return;
      const range = createTextRange(
        speechRoot,
        baseOffset + sentence.start,
        baseOffset + sentence.end
      );
      if (range) css.highlights.set("a11y-speech", new HighlightClass(range));
    }
    function getSource() {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) {
        const range = selection.getRangeAt(0);
        const ancestor = range.commonAncestorContainer;
        const element = ancestor.nodeType === Node.ELEMENT_NODE ? ancestor : ancestor.parentElement;
        const root2 = element?.closest(CONFIG.textSelectors) || element?.closest("main, [role='main'], article") || document.body;
        const selectedText = selection.toString();
        let offset = -1;
        try {
          const prefix = document.createRange();
          prefix.selectNodeContents(root2);
          prefix.setEnd(range.startContainer, range.startOffset);
          offset = prefix.toString().length;
        } catch {
        }
        return { root: root2, text: selectedText, offset };
      }
      const focused = document.activeElement instanceof Element ? document.activeElement.closest(CONFIG.textSelectors) : null;
      const root = getCurrentParagraph() || focused || document.querySelector("main, [role='main'], article") || document.body;
      return { root, text: root.textContent ?? "", offset: 0 };
    }
    function start() {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        setStatus("speechUnsupported");
        return;
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setStatus("speechResumed");
        return;
      }
      if (window.speechSynthesis.speaking) return;
      const source = getSource();
      if (!source.text.trim()) {
        setStatus("noReadableText");
        return;
      }
      speechRoot = source.root;
      baseOffset = source.offset;
      sentences = [];
      const sentencePattern = /[^.!?。！？]+(?:[.!?。！？]+|$)/g;
      let match;
      while (match = sentencePattern.exec(source.text)) {
        sentences.push({ start: match.index, end: match.index + match[0].length });
      }
      utterance = new SpeechSynthesisUtterance(source.text);
      utterance.lang = detectLanguage(getState2().language) === "en" ? "en-US" : "de-DE";
      utterance.rate = getState2().speechRate;
      utterance.onboundary = (event) => highlightSentence(event.charIndex || 0);
      utterance.onend = () => {
        clearHighlight();
        setStatus("speechFinished");
      };
      utterance.onerror = () => {
        clearHighlight();
        setStatus("speechStartFailed");
      };
      window.speechSynthesis.speak(utterance);
      setStatus("speechRunning");
    }
    function pause() {
      if (!window.speechSynthesis?.speaking) return;
      window.speechSynthesis.pause();
      setStatus("speechPaused");
    }
    function stop() {
      window.speechSynthesis?.cancel();
      clearHighlight();
      setStatus("speechStopped");
    }
    function syncHighlight() {
      if (!getState2().highlightSentence) clearHighlight();
    }
    return {
      start,
      pause,
      stop,
      clearHighlight,
      syncHighlight,
      refreshText: () => {
        if (statusKey) status.textContent = t2(statusKey);
      }
    };
  }
  var init_text_to_speech = __esm({
    "src/features/text-to-speech.ts"() {
      "use strict";
      init_config();
      init_language();
    }
  });

  // src/styles/widget.ts
  function widgetCSS() {
    return `
      :host {
        all: initial;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        font-size: 16px;
        line-height: 1.4;
        color: #1a1a2e;
      }

      *, *::before, *::after {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      [hidden] {
        display: none !important;
      }

      .wrapper {
        position: fixed;
        bottom: 20px;
        left: 20px;
        z-index: 999999;
      }

      :host([data-reduced-motion]) *,
      :host([data-reduced-motion]) *::before,
      :host([data-reduced-motion]) *::after {
        animation-duration: 0.001ms !important;
        animation-delay: 0ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.001ms !important;
        scroll-behavior: auto !important;
      }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.001ms !important;
          animation-delay: 0ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.001ms !important;
          scroll-behavior: auto !important;
        }
      }

      .reading-progress {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 10px;
        background: #e2e8f0;
        visibility: hidden;
        pointer-events: none;
        z-index: 999998;
      }
      .reading-progress-fill {
        width: 0;
        height: 100%;
        background: #005fcc;
        box-shadow: 0 1px 5px rgba(0, 95, 204, 0.45);
        transition: width 0.12s linear;
      }
      .reading-progress-label {
        position: absolute;
        top: 16px;
        right: 12px;
        padding: 6px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        color: #172033;
        font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.4;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
      }
      .reading-progress.visible,
      .reading-ruler.visible,
      .reading-magnifier.visible {
        visibility: visible;
      }
      .focus-mask-overlay {
        position: fixed;
        inset: 0;
        background: linear-gradient(
          to bottom,
          rgba(0, 0, 0, 0.58) 0,
          rgba(0, 0, 0, 0.58) var(--focus-mask-top, 0px),
          transparent var(--focus-mask-top, 0px),
          transparent var(--focus-mask-bottom, 0px),
          rgba(0, 0, 0, 0.58) var(--focus-mask-bottom, 0px),
          rgba(0, 0, 0, 0.58) 100%
        );
        visibility: hidden;
        pointer-events: none;
        z-index: 999996;
      }
      .focus-mask-overlay.visible {
        visibility: visible;
      }
      .reading-ruler {
        position: fixed;
        left: 0;
        right: 0;
        background: rgba(255, 235, 59, 0.18);
        border-block: 1px solid rgba(0, 0, 0, 0.45);
        visibility: hidden;
        pointer-events: none;
        z-index: 999997;
      }
      .reading-magnifier {
        position: fixed;
        width: min(300px, calc(100vw - 16px));
        height: 160px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 8px;
        border: 3px solid #005fcc;
        border-radius: 14px;
        background: #fff;
        color: #172033;
        font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
        font-size: 28px;
        font-weight: 600;
        line-height: 1.45;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
        visibility: hidden;
        pointer-events: none;
        z-index: 999996;
      }
      .reading-magnifier-title {
        color: #005fcc;
        font-size: 16px;
        font-weight: 800;
        text-transform: uppercase;
      }
      .reading-magnifier-viewport {
        position: relative;
        flex: 1;
        overflow: hidden;
        border: 1px solid #cbd5e1;
        background: #fff;
      }
      .reading-magnifier-content {
        position: absolute;
        top: 0;
        left: 0;
        transform-origin: top left;
        pointer-events: none;
      }

      /* ── Trigger Button ─────────────────────────────────────── */
      .trigger-btn {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        background: #005fcc;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0,0,0,0.25);
        transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
      }
      .trigger-btn:hover {
        background: #004ba3;
        transform: scale(1.06);
        box-shadow: 0 6px 20px rgba(0,0,0,0.30);
      }
      .trigger-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 3px;
      }
      .trigger-btn svg {
        pointer-events: none;
      }

      /* ── Panel ──────────────────────────────────────────────── */
      .panel {
        position: absolute;
        bottom: 70px;
        left: 0;
        width: min(380px, calc(100vw - 40px));
        max-height: min(80vh, calc(100vh - 112px));
        max-height: min(80dvh, calc(100dvh - 112px));
        background: #ffffff;
        border-radius: 14px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.18);
        border: 1px solid #e2e2e2;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: a11y-slide-up 0.22s ease-out;
      }
      .panel.hidden {
        display: none !important;
      }

      @keyframes a11y-slide-up {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      /* ── Panel Header ───────────────────────────────────────── */
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        background: #f7f8fa;
        border-bottom: 1px solid #e5e5e5;
      }
      .panel-title {
        font-weight: 700;
        font-size: 15px;
        color: #1a1a2e;
      }
      .panel-heading {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .save-status {
        min-height: 1em;
        color: #276749;
        font-size: 14px;
        font-weight: 600;
        visibility: hidden;
      }
      .save-status.visible {
        visibility: visible;
      }
      .save-status.error {
        color: #9b1c1c;
      }
      .icon-btn {
        width: 34px;
        height: 34px;
        border: none;
        background: transparent;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #555;
        transition: background 0.15s;
      }
      .icon-btn:hover {
        background: #e8e8e8;
      }
      .icon-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Panel Body ─────────────────────────────────────────── */
      .panel-body {
        overflow-y: auto;
        padding: 16px 18px 20px;
        flex: 1;
      }

      /* ── Tabs ───────────────────────────────────────────────── */
      .tabs {
        display: flex;
        gap: 4px;
        margin-bottom: 16px;
        background: #f0f1f3;
        border-radius: 10px;
        padding: 4px;
      }
      .tab {
        flex: 1;
        padding: 8px 6px;
        border: none;
        background: transparent;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        color: #555;
        cursor: pointer;
        transition: background 0.15s, color 0.15s;
      }
      .tab:hover {
        color: #1a1a2e;
      }
      .tab.active {
        background: #fff;
        color: #005fcc;
        box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      }
      .tab:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Tab Panels ─────────────────────────────────────────── */
      .tab-panel.hidden { display: none !important; }

      /* ── Section Labels ─────────────────────────────────────── */
      .section-label {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #888;
        margin-bottom: 10px;
        margin-top: 16px;
      }
      .section-label:first-child { margin-top: 0; }

      /* ── Profile Grid ───────────────────────────────────────── */
      .profile-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 8px;
      }
      .profile-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 14px 6px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 10px;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s, transform 0.1s;
      }
      .profile-btn:hover {
        border-color: #005fcc;
        background: #f0f7ff;
      }
      .profile-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        box-shadow: 0 0 0 1px #005fcc inset;
      }
      .profile-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .profile-icon {
        font-size: 22px;
        line-height: 1;
      }
      .profile-name {
        font-size: 14px;
        font-weight: 600;
        color: #333;
        text-align: center;
      }

      /* ── Contrast Grid ──────────────────────────────────────── */
      .contrast-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        gap: 6px;
      }
      .contrast-btn {
        padding: 8px 4px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s;
        color: #333;
      }
      .contrast-btn:hover {
        border-color: #005fcc;
      }
      .contrast-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        color: #005fcc;
      }
      .contrast-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Steppers ───────────────────────────────────────────── */
      .stepper-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .stepper-btn {
        width: 38px;
        height: 38px;
        border: 2px solid #ddd;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 18px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333;
        transition: border-color 0.15s, background 0.15s;
      }
      .stepper-btn:hover {
        border-color: #005fcc;
        background: #f0f7ff;
      }
      .stepper-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .stepper-btn.reset {
        margin-left: auto;
        font-size: 16px;
        color: #888;
        border-color: transparent;
        background: transparent;
      }
      .stepper-btn.reset:hover {
        color: #d33;
        border-color: transparent;
        background: #fff0f0;
      }
      .stepper-value {
        min-width: 60px;
        text-align: center;
        font-weight: 700;
        font-size: 16px;
        color: #1a1a2e;
      }

      /* ── Alignment Row ──────────────────────────────────────── */
      .align-row {
        display: flex;
        gap: 6px;
      }
      .align-btn {
        flex: 1;
        padding: 8px 6px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s;
        color: #333;
      }
      .align-btn:hover {
        border-color: #005fcc;
      }
      .align-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        color: #005fcc;
      }
      .align-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Toggle Switches ────────────────────────────────────── */
      .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;
      }
      .toggle-row:last-child {
        border-bottom: none;
      }
      .toggle-label {
        font-weight: 600;
        font-size: 16px;
        color: #333;
      }
      .toggle {
        width: 48px;
        height: 26px;
        border: none;
        border-radius: 13px;
        background: #ccc;
        position: relative;
        cursor: pointer;
        transition: background 0.2s;
        flex-shrink: 0;
      }
      .toggle.on {
        background: #005fcc;
      }
      .toggle:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 3px;
      }
      .toggle-thumb {
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        background: #fff;
        border-radius: 50%;
        box-shadow: 0 1px 4px rgba(0,0,0,0.2);
        transition: transform 0.2s;
        pointer-events: none;
      }
      .toggle.on .toggle-thumb {
        transform: translateX(22px);
      }

      .range-row,
      .select-row,
      .info-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 0;
        color: #333;
        font-size: 15px;
        font-weight: 600;
      }
      .range-row {
        flex-wrap: wrap;
      }
      .range-row span {
        display: flex;
        justify-content: space-between;
        width: 100%;
      }
      .range-control {
        width: 100%;
        min-height: 32px;
        accent-color: #005fcc;
      }
      .select-row select,
      .timer-settings input {
        min-height: 42px;
        max-width: 62%;
        padding: 6px 8px;
        border: 1px solid #767676;
        border-radius: 6px;
        background: #fff;
        color: #222;
        font: inherit;
      }
      .action-row {
        display: flex;
        gap: 8px;
        margin: 8px 0;
      }
      .action-btn,
      .reset-all-btn {
        min-height: 44px;
        padding: 8px 12px;
        border: 1px solid #005fcc;
        border-radius: 6px;
        background: #fff;
        color: #004b9b;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
      }
      .action-btn {
        flex: 1;
      }
      .reset-all-btn {
        width: 100%;
        margin-top: 16px;
      }
      .action-btn:hover,
      .reset-all-btn:hover {
        background: #edf5ff;
      }
      .action-btn:focus-visible,
      .reset-all-btn:focus-visible,
      .range-control:focus-visible,
      .select-row select:focus-visible,
      .timer-settings input:focus-visible,
      .calm-notice button:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .timer-settings {
        display: grid;
        grid-template-columns: 1fr 84px;
        align-items: center;
        gap: 8px;
        padding: 8px 0;
      }
      .timer-settings label {
        font-size: 15px;
        font-weight: 600;
      }
      .timer-settings input {
        max-width: none;
        width: 100%;
      }
      .inline-status {
        min-height: 24px;
        color: #333;
        font-size: 14px;
      }
      .calm-notice {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
        padding: 8px 10px;
        border-left: 3px solid #005fcc;
        background: #eef5fc;
        color: #222;
        font-size: 14px;
      }
      .calm-notice button {
        min-height: 40px;
        border: 0;
        background: transparent;
        color: #004b9b;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
      }
      .calm-notice.assertive {
        border-left-color: #9b1c1c;
        background: #fff0f0;
      }
      .page-outline {
        max-height: 220px;
        overflow: auto;
        border-left: 2px solid #c5d7eb;
        padding: 4px 0 4px 12px;
      }
      .page-outline a {
        display: block;
        padding: 6px 0;
        color: #004b9b;
        text-decoration: underline;
        overflow-wrap: anywhere;
      }
      .profile-disclosure {
        margin: 16px 0;
        border: 1px solid #aebdce;
        border-radius: 6px;
        background: #fff;
      }
      .profile-disclosure summary {
        min-height: 48px;
        padding: 12px;
        color: #222;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
      }
      .profile-disclosure summary:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .profile-settings-content {
        padding: 0 12px 12px;
      }
      .reading-aids-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px 12px;
        align-items: start;
      }
      .reading-aids-grid > .section-label {
        margin: 8px 0 0;
      }
      .reading-aids-grid > .toggle-row,
      .reading-aids-grid > .select-row {
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        padding: 10px;
        border: 1px solid #e3e8ef;
        border-radius: 8px;
        background: #f8fafc;
      }
      .reading-aids-grid > .select-row {
        grid-column: 1 / -1;
      }
      .reading-aids-grid > .toggle-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: space-between;
        gap: 10px;
        min-height: 76px;
      }
      .reading-aids-grid > .toggle-row .toggle {
        justify-self: end;
      }
      .reading-aids-grid > .link-highlight-setting {
        grid-column: 1 / -1;
      }
      .reading-aids-grid .link-highlight-setting .toggle-label {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .reading-aids-grid .toggle-label {
        display: block;
        width: 100%;
        min-width: 0;
        overflow-wrap: normal;
        hyphens: auto;
        font-size: 14px;
        line-height: 1.4;
      }
      .link-highlight-description {
        color: #526173;
        font-size: 12px;
        font-weight: 400;
        line-height: 1.35;
      }
      .reading-aids-grid > .section-label,
      .reading-aids-grid > .range-row,
      .reading-aids-grid > .action-row,
      .reading-aids-grid > .inline-status,
      .reading-aids-grid > .info-row,
      .reading-aids-grid > .page-outline,
      .reading-aids-grid > #timer-controls {
        grid-column: 1 / -1;
      }
      .reading-aids-grid > .select-row {
        flex-direction: column;
        align-items: stretch;
        gap: 4px;
      }
      .reading-aids-grid > .select-row span {
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: 14px;
        line-height: 1.35;
      }
      .reading-aids-grid > .select-row select {
        width: 100%;
        max-width: none;
        min-width: 0;
        box-sizing: border-box;
      }

      :host([data-dark-theme]) {
        color: #f1f5f9;
        color-scheme: dark;
      }
      :host([data-dark-theme]) .panel {
        background: #242424;
        border-color: #4a4a4a;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .panel-header {
        background: #303030;
        border-bottom-color: #4a4a4a;
      }
      :host([data-dark-theme]) .panel-title,
      :host([data-dark-theme]) .stepper-value {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .icon-btn {
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .icon-btn:hover,
      :host([data-dark-theme]) .tabs,
      :host([data-dark-theme]) .profile-btn,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn,
      :host([data-dark-theme]) .reading-aids-grid > .toggle-row,
      :host([data-dark-theme]) .reading-aids-grid > .select-row {
        background: #383838;
      }
      :host([data-dark-theme]) .icon-btn:hover {
        background: #4a4a4a;
      }
      :host([data-dark-theme]) .tabs {
        background: #181818;
      }
      :host([data-dark-theme]) .tab,
      :host([data-dark-theme]) .section-label,
      :host([data-dark-theme]) .profile-name,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn,
      :host([data-dark-theme]) .toggle-label,
      :host([data-dark-theme]) .range-row,
      :host([data-dark-theme]) .select-row,
      :host([data-dark-theme]) .info-row,
      :host([data-dark-theme]) .timer-settings label,
      :host([data-dark-theme]) .inline-status {
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .tab:hover {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .tab.active,
      :host([data-dark-theme]) .profile-btn.active,
      :host([data-dark-theme]) .contrast-btn.active,
      :host([data-dark-theme]) .align-btn.active {
        background: #505050;
        color: #fff;
      }
      :host([data-dark-theme]) .profile-btn,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn {
        border-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-btn:hover,
      :host([data-dark-theme]) .stepper-btn:hover {
        background: #4a4a4a;
      }
      :host([data-dark-theme]) .toggle-row {
        border-bottom-color: #475569;
      }
      :host([data-dark-theme]) .stepper-btn.reset {
        background: transparent;
      }
      :host([data-dark-theme]) .stepper-btn.reset:hover {
        background: #450a0a;
      }
      :host([data-dark-theme]) .select-row select,
      :host([data-dark-theme]) .timer-settings input {
        background: #1c1c1c;
        border-color: #5a5a5a;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .action-btn,
      :host([data-dark-theme]) .reset-all-btn {
        background: #242424;
        color: #e0e0e0;
      }
      :host([data-dark-theme]) .action-btn:hover,
      :host([data-dark-theme]) .reset-all-btn:hover {
        background: #4a4a4a;
        color: #fff;
      }
      :host([data-dark-theme]) .calm-notice {
        background: #333;
        color: #f0f0f0;
      }
      :host([data-dark-theme]) .calm-notice button,
      :host([data-dark-theme]) .page-outline a {
        color: #e0e0e0;
      }
      :host([data-dark-theme]) .calm-notice.assertive {
        background: #450a0a;
      }
      :host([data-dark-theme]) .page-outline {
        border-left-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-disclosure {
        background: #292929;
        border-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-disclosure summary {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .reading-aids-grid > .toggle-row,
      :host([data-dark-theme]) .reading-aids-grid > .select-row {
        border-color: #4a4a4a;
      }
      :host([data-dark-theme]) .link-highlight-description {
        color: #bdbdbd;
      }

      @media (max-width: 420px) {
        .profile-grid,
        .contrast-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .panel-body {
          padding: 14px 12px 18px;
        }
        .panel-header {
          padding: 12px;
        }
      }
      @media (max-width: 360px) {
        .reading-aids-grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `;
  }
  var init_widget = __esm({
    "src/styles/widget.ts"() {
      "use strict";
    }
  });

  // src/ui/panel.ts
  function text(key, t2) {
    return `<span data-i18n="${key}">${t2(key)}</span>`;
  }
  function selectedAttribute(state2, setting, value) {
    return String(state2[setting]) === value ? " selected" : "";
  }
  function selectRow(state2, t2, options) {
    const choices = options.options.map(
      (option) => `<option value="${option.value}"${selectedAttribute(state2, options.setting, option.value)} data-i18n="${option.labelKey}">${t2(option.labelKey)}</option>`
    ).join("");
    return `
    <label class="select-row" for="${options.id}">
      ${text(options.labelKey, t2)}
      <select id="${options.id}" data-setting="${options.setting}" data-i18n-label="${options.ariaKey}" aria-label="${t2(options.ariaKey)}">
        ${choices}
      </select>
    </label>`;
  }
  function rangeRow(state2, t2, options) {
    const output = options.setting === "speechRate" ? `${Number(state2[options.setting]).toFixed(1)}×` : `${String(state2[options.setting])}%`;
    return `
    <label class="range-row" for="${options.id}">
      <span>${text(options.labelKey, t2)} <output data-value-for="${options.setting}">${output}</output></span>
      <input id="${options.id}" class="range-control" type="range" min="${options.min}" max="${options.max}" step="${options.step}" data-setting="${options.setting}" value="${String(state2[options.setting])}" data-i18n-label="${options.ariaKey}" aria-label="${t2(options.ariaKey)}">
    </label>`;
  }
  function toggleRow(state2, t2, options) {
    const className = options.extraClass ? ` ${options.extraClass}` : "";
    const description = options.extraClass ? `<span class="link-highlight-description" id="link-highlight-description" data-i18n="highlightLinksDescription">${t2("highlightLinksDescription")}</span>` : "";
    return `
    <div class="toggle-row${className}">
      <span class="toggle-label">${text(options.labelKey, t2)}${description}</span>
      <button class="toggle" role="switch" aria-checked="${state2[options.setting]}" data-toggle="${options.setting}" data-i18n-label="${options.ariaKey}" aria-label="${t2(options.ariaKey)}"${options.extraClass ? ' aria-describedby="link-highlight-description"' : ""}>
        <span class="toggle-thumb"></span>
      </button>
    </div>`;
  }
  function stepper(state2, t2, options) {
    return `
    <div class="section-label" data-i18n="${options.labelKey}">${t2(options.labelKey)}</div>
    <div class="stepper-row">
      <button class="stepper-btn" data-action="${options.setting}-down" data-i18n-label="${options.downKey}" aria-label="${t2(options.downKey)}">−</button>
      <span class="stepper-value" id="${options.setting}-val">${String(state2[options.setting])}%</span>
      <button class="stepper-btn" data-action="${options.setting}-up" data-i18n-label="${options.upKey}" aria-label="${t2(options.upKey)}">+</button>
      <button class="stepper-btn reset" data-action="${options.setting}-reset" data-i18n-label="${options.resetKey}" aria-label="${t2(options.resetKey)}" data-i18n-title="reset" title="${t2("reset")}">↺</button>
    </div>`;
  }
  function buildPanelMarkup(state2, t2) {
    return `
      <style id="a11y-widget-style"></style>
      <div id="wrapper" class="wrapper">
        <button
          id="a11y-trigger"
          class="trigger-btn"
          data-i18n-label="openSettings"
          aria-label="${t2("openSettings")}"
          aria-expanded="false"
          aria-controls="a11y-panel"
          data-i18n-title="widgetTitle"
          title="${t2("widgetTitle")}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" aria-hidden="true" focusable="false">
            <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="4"/>
            <circle cx="32" cy="14" r="5" fill="currentColor"/>
            <path d="M20 30 h24 M32 18 v12 M24 42 l-4 12 M40 42 l4 12" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>
          </svg>
        </button>

        <div id="a11y-panel" class="panel hidden" role="dialog" data-i18n-label="settingsDialog" aria-label="${t2("settingsDialog")}" tabindex="-1">
          <div class="panel-header">
            <div class="panel-heading">
              <span class="panel-title" data-i18n="settings">${t2("settings")}</span>
              <span id="save-status" class="save-status" role="status" aria-live="polite" aria-atomic="true"></span>
            </div>
            <button id="a11y-close" class="icon-btn" data-i18n-label="closePanel" aria-label="${t2("closePanel")}" data-i18n-title="close" title="${t2("close")}">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="panel-body">

            <label class="select-row language-row" for="language-select">
              ${text("language", t2)}
              <select id="language-select" data-i18n-label="language" aria-label="${t2("language")}">
                <option value="auto"${selectedAttribute(state2, "language", "auto")} data-i18n="automatic">${t2("automatic")}</option>
                <option value="de"${selectedAttribute(state2, "language", "de")} data-i18n="german">${t2("german")}</option>
                <option value="en"${selectedAttribute(state2, "language", "en")} data-i18n="english">${t2("english")}</option>
              </select>
            </label>

            ${selectRow(state2, t2, {
      id: "widget-theme",
      labelKey: "widgetAppearance",
      setting: "widgetTheme",
      ariaKey: "widgetAppearance",
      options: [
        { value: "system", labelKey: "system" },
        { value: "light", labelKey: "light" },
        { value: "dark", labelKey: "dark" }
      ]
    })}

            <nav class="tabs" role="tablist" data-i18n-label="settingsCategories" aria-label="${t2("settingsCategories")}">
              <button class="tab active" role="tab" aria-selected="true" aria-controls="tab-profiles" id="btn-profiles" data-i18n="profiles">${t2("profiles")}</button>
              <button class="tab" role="tab" aria-selected="false" aria-controls="tab-display" id="btn-display" tabindex="-1" data-i18n="display">${t2("display")}</button>
              <button class="tab" role="tab" aria-selected="false" aria-controls="tab-reading" id="btn-reading" tabindex="-1" data-i18n="readingAids">${t2("readingAids")}</button>
            </nav>

            <div class="tab-panel" id="tab-profiles" role="tabpanel" aria-labelledby="btn-profiles">
              <div class="section-label" data-i18n="presets">${t2("presets")}</div>
              <div class="profile-grid">
                <button class="profile-btn" data-profile="vision" data-i18n-label="enableVisualProfile" aria-label="${t2("enableVisualProfile")}">
                  <span class="profile-icon">👁</span><span class="profile-name" data-i18n="visualImpairment">${t2("visualImpairment")}</span>
                </button>
                <button class="profile-btn" data-profile="dyslexie" data-i18n-label="enableDyslexiaProfile" aria-label="${t2("enableDyslexiaProfile")}">
                  <span class="profile-icon">📖</span><span class="profile-name" data-i18n="dyslexia">${t2("dyslexia")}</span>
                </button>
                <button class="profile-btn" data-profile="adhs" data-i18n-label="enableAdhdMode" aria-label="${t2("enableAdhdMode")}">
                  <span class="profile-icon">🧠</span><span class="profile-name" data-i18n="adhdMode">${t2("adhdMode")}</span>
                </button>
                <button class="profile-btn" data-profile="motor" data-i18n-label="enableMotorProfile" aria-label="${t2("enableMotorProfile")}">
                  <span class="profile-icon">🖱</span><span class="profile-name" data-i18n="motorSkills">${t2("motorSkills")}</span>
                </button>
                <button class="profile-btn" data-profile="kognitiv" data-i18n-label="enableCognitiveProfile" aria-label="${t2("enableCognitiveProfile")}">
                  <span class="profile-icon">💡</span><span class="profile-name" data-i18n="cognitive">${t2("cognitive")}</span>
                </button>
                <button class="profile-btn" data-profile="epilepsie" data-i18n-label="enableEpilepsyProfile" aria-label="${t2("enableEpilepsyProfile")}">
                  <span class="profile-icon">⚡</span><span class="profile-name" data-i18n="epilepsy">${t2("epilepsy")}</span>
                </button>
              </div>
            </div>

            <div class="tab-panel hidden" id="tab-display" role="tabpanel" aria-labelledby="btn-display">
              <div class="section-label" data-i18n="contrast">${t2("contrast")}</div>
              <div class="contrast-grid">
                <button class="contrast-btn${state2.contrast === "normal" ? " active" : ""}" data-contrast="normal" aria-pressed="${state2.contrast === "normal"}" data-i18n="normal">${t2("normal")}</button>
                <button class="contrast-btn${state2.contrast === "dark" ? " active" : ""}" data-contrast="dark" aria-pressed="${state2.contrast === "dark"}" data-i18n="dark">${t2("dark")}</button>
                <button class="contrast-btn${state2.contrast === "light" ? " active" : ""}" data-contrast="light" aria-pressed="${state2.contrast === "light"}" data-i18n="light">${t2("light")}</button>
                <button class="contrast-btn${state2.contrast === "high" ? " active" : ""}" data-contrast="high" aria-pressed="${state2.contrast === "high"}" data-i18n="highContrast">${t2("highContrast")}</button>
              </div>

              ${stepper(state2, t2, { setting: "textSize", labelKey: "textSize", downKey: "decreaseTextSize", upKey: "increaseTextSize", resetKey: "resetTextSize" })}
              ${stepper(state2, t2, { setting: "lineHeight", labelKey: "lineHeight", downKey: "decreaseLineHeight", upKey: "increaseLineHeight", resetKey: "resetLineHeight" })}
              ${stepper(state2, t2, { setting: "letterSpacing", labelKey: "letterSpacing", downKey: "decreaseLetterSpacing", upKey: "increaseLetterSpacing", resetKey: "resetLetterSpacing" })}

              <div class="section-label" data-i18n="textAlign">${t2("textAlign")}</div>
              <div class="align-row">
                ${ALIGN_OPTIONS.map(
      (option) => `<button class="align-btn${String(state2.textAlign) === option.value ? " active" : ""}" data-align="${option.value}" aria-pressed="${String(state2.textAlign) === option.value}" data-i18n="${option.labelKey}">${t2(option.labelKey)}</button>`
    ).join("")}
              </div>
            </div>

            <div class="tab-panel hidden" id="tab-reading" role="tabpanel" aria-labelledby="btn-reading">
              <details class="profile-disclosure" data-profile-settings="general" open>
                <summary data-i18n="generalReadingAids">${t2("generalReadingAids")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${rangeRow(state2, t2, { id: "general-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSize", min: 60, max: 400, step: 10 })}
                  ${toggleRow(state2, t2, { labelKey: "readingProgress", setting: "readingProgress", ariaKey: "showReadingProgress" })}
                  ${toggleRow(state2, t2, { labelKey: "showReadingTime", setting: "readingTime", ariaKey: "showEstimatedReadingTime" })}
                  <div id="reading-time-row" class="info-row"><span data-i18n="estimatedReadingTime">${t2("estimatedReadingTime")}</span><strong id="reading-time">${t2("calculating")}</strong></div>

                  ${toggleRow(state2, t2, { labelKey: "readingRuler", setting: "readingRuler", ariaKey: "enableReadingRuler" })}
                  ${selectRow(state2, t2, {
      id: "ruler-movement",
      labelKey: "rulerMovement",
      setting: "rulerMovement",
      ariaKey: "rulerMovement",
      options: [
        { value: "snap", labelKey: "snapToLines" },
        { value: "pointer", labelKey: "followPointer" }
      ]
    })}
                  ${toggleRow(state2, t2, { labelKey: "highlightLinks", setting: "linkHighlight", ariaKey: "highlightLinks", extraClass: "link-highlight-setting" })}
                  ${toggleRow(state2, t2, { labelKey: "markHeadings", setting: "headingHighlight", ariaKey: "markHeadings" })}
                  ${toggleRow(state2, t2, { labelKey: "grayscale", setting: "grayscale", ariaKey: "enableGrayscale" })}
                  ${toggleRow(state2, t2, { labelKey: "readingMagnifier", setting: "readingMagnifier", ariaKey: "enableReadingMagnifier" })}

                  <div class="section-label" data-i18n="readAloud">${t2("readAloud")}</div>
                  <div class="action-row">
                    <button class="action-btn" type="button" data-speech="play" data-i18n-label="readAloudSelection" aria-label="${t2("readAloudSelection")}" data-i18n="readAloud">${t2("readAloud")}</button>
                    <button class="action-btn" type="button" data-speech="pause" data-i18n-label="pauseReading" aria-label="${t2("pauseReading")}" data-i18n="pause">${t2("pause")}</button>
                    <button class="action-btn" type="button" data-speech="stop" data-i18n-label="stopReading" aria-label="${t2("stopReading")}" data-i18n="stop">${t2("stop")}</button>
                  </div>
                  ${rangeRow(state2, t2, { id: "speech-rate", labelKey: "speechRate", setting: "speechRate", ariaKey: "speechRate", min: 0.7, max: 1.5, step: 0.1 })}
                  <div id="speech-status" class="inline-status" role="status" aria-live="polite"></div>
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="vision">
                <summary data-i18n="visualImpairment">${t2("visualImpairment")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${rangeRow(state2, t2, { id: "vision-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSizeVisual", min: 80, max: 200, step: 5 })}
                  ${rangeRow(state2, t2, { id: "vision-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeightVisual", min: 100, max: 220, step: 5 })}
                  ${rangeRow(state2, t2, { id: "vision-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacingVisual", min: 100, max: 180, step: 5 })}
                  ${selectRow(state2, t2, { id: "vision-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFontVisual", options: FONT_OPTIONS })}
                  ${toggleRow(state2, t2, { labelKey: "highlightLinks", setting: "linkHighlight", ariaKey: "visualHighlightLinks" })}
                  ${toggleRow(state2, t2, { labelKey: "highlightHeadings", setting: "headingHighlight", ariaKey: "visualHighlightHeadings" })}
                  ${toggleRow(state2, t2, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "visualLimitLines" })}
                  ${toggleRow(state2, t2, { labelKey: "grayscale", setting: "grayscale", ariaKey: "visualGrayscale" })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="dyslexie">
                <summary data-i18n="dyslexiaSettings">${t2("dyslexiaSettings")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${selectRow(state2, t2, { id: "dyslexie-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "dyslexiaFont", options: DYSLEXIA_FONT_OPTIONS })}
                  ${rangeRow(state2, t2, { id: "dyslexie-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSize", min: 80, max: 200, step: 10 })}
                  ${rangeRow(state2, t2, { id: "dyslexie-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeight", min: 100, max: 220, step: 10 })}
                  ${rangeRow(state2, t2, { id: "dyslexie-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacing", min: 100, max: 180, step: 5 })}
                  ${rangeRow(state2, t2, { id: "dyslexie-word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacing", min: 80, max: 180, step: 5 })}
                  ${toggleRow(state2, t2, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "limitLongLines" })}
                  ${selectRow(state2, t2, {
      id: "dyslexie-background",
      labelKey: "backgroundColor",
      setting: "colorTheme",
      ariaKey: "backgroundColor",
      options: [
        { value: "normal", labelKey: "default" },
        { value: "cream", labelKey: "cream" },
        { value: "lightblue", labelKey: "lightBlue" }
      ]
    })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="kognitiv">
                <summary data-i18n="cognitiveSettings">${t2("cognitiveSettings")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  ${selectRow(state2, t2, { id: "kognitiv-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFontCognitive", options: FONT_OPTIONS })}
                  ${rangeRow(state2, t2, { id: "kognitiv-text-size", labelKey: "fontSize", setting: "textSize", ariaKey: "fontSizeCognitive", min: 80, max: 200, step: 10 })}
                  ${rangeRow(state2, t2, { id: "kognitiv-line-height", labelKey: "lineHeight", setting: "lineHeight", ariaKey: "lineHeightCognitive", min: 100, max: 220, step: 10 })}
                  ${rangeRow(state2, t2, { id: "kognitiv-letter-spacing", labelKey: "letterSpacing", setting: "letterSpacing", ariaKey: "letterSpacingCognitive", min: 100, max: 180, step: 5 })}
                  ${rangeRow(state2, t2, { id: "kognitiv-word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacingCognitive", min: 80, max: 180, step: 5 })}
                  ${selectRow(state2, t2, { id: "kognitiv-text-align", labelKey: "textAlign", setting: "textAlign", ariaKey: "textAlignCognitive", options: ALIGN_OPTIONS })}
                  ${toggleRow(state2, t2, { labelKey: "limitLongLines", setting: "constrainLineWidth", ariaKey: "limitTextWidthCognitive" })}
                  ${toggleRow(state2, t2, { labelKey: "stopAnimations", setting: "reduceDistractions", ariaKey: "stopAnimationsCognitive" })}
                  ${toggleRow(state2, t2, { labelKey: "calmNotices", setting: "calmNotifications", ariaKey: "enableCalmNotices" })}
                </div>
              </details>

              <details class="profile-disclosure" data-profile-settings="adhs">
                <summary data-i18n="adhdMode">${t2("adhdMode")}</summary>
                <div class="profile-settings-content reading-aids-grid">
                  <div class="section-label" data-i18n="orientation">${t2("orientation")}</div>
                  ${toggleRow(state2, t2, { labelKey: "focusMask", setting: "focusMode", ariaKey: "enableFocusMask" })}
                  ${rangeRow(state2, t2, { id: "ruler-height", labelKey: "maskHeight", setting: "rulerHeight", ariaKey: "maskHeight", min: 60, max: 240, step: 10 })}

                  <div class="section-label" data-i18n="distractions">${t2("distractions")}</div>
                  ${toggleRow(state2, t2, { labelKey: "stopAnimations", setting: "reduceDistractions", ariaKey: "stopAnimations" })}
                  ${toggleRow(state2, t2, { labelKey: "hideBanners", setting: "hideDistractions", ariaKey: "hideBanners" })}

                  <div class="section-label" data-i18n="reading">${t2("reading")}</div>
                  ${toggleRow(state2, t2, { labelKey: "bionicReading", setting: "bionicReading", ariaKey: "enableBionicReading" })}
                  ${selectRow(state2, t2, { id: "reading-font", labelKey: "readingFont", setting: "readingFont", ariaKey: "readingFont", options: ADHD_FONT_OPTIONS })}
                  ${rangeRow(state2, t2, { id: "word-spacing", labelKey: "wordSpacing", setting: "wordSpacing", ariaKey: "wordSpacing", min: 80, max: 180, step: 5 })}
                  ${toggleRow(state2, t2, { labelKey: "limitWidth60", setting: "constrainLineWidth", ariaKey: "limitTextWidth" })}
                  ${toggleRow(state2, t2, { labelKey: "highlightCurrentParagraph", setting: "highlightParagraph", ariaKey: "highlightCurrentParagraph" })}
                  ${toggleRow(state2, t2, { labelKey: "highlightSentenceWhileReading", setting: "highlightSentence", ariaKey: "highlightSentence" })}

                  <div class="section-label" data-i18n="readingTimeAndTimer">${t2("readingTimeAndTimer")}</div>
                  ${toggleRow(state2, t2, { labelKey: "enableFocusTimer", setting: "pomodoroEnabled", ariaKey: "enableFocusTimer" })}
                  <div id="timer-controls"${state2.pomodoroEnabled ? "" : " hidden"}>
                    <div class="timer-settings">
                      <label for="pomodoro-minutes" data-i18n="focusMinutes">${t2("focusMinutes")}</label>
                      <input id="pomodoro-minutes" type="number" min="1" max="90" data-setting="pomodoroMinutes" value="${String(state2.pomodoroMinutes)}" data-i18n-label="focusDuration" aria-label="${t2("focusDuration")}">
                      <label for="break-minutes" data-i18n="breakMinutes">${t2("breakMinutes")}</label>
                      <input id="break-minutes" type="number" min="1" max="30" data-setting="breakMinutes" value="${String(state2.breakMinutes)}" data-i18n-label="breakDuration" aria-label="${t2("breakDuration")}">
                    </div>
                    <div class="action-row">
                      <button class="action-btn" type="button" data-timer="start" data-i18n="start">${t2("start")}</button>
                      <button class="action-btn" type="button" data-timer="pause" data-i18n="pause">${t2("pause")}</button>
                      <button class="action-btn" type="button" data-timer="reset" data-i18n="reset">${t2("reset")}</button>
                    </div>
                    <div id="timer-status" class="inline-status" role="timer" aria-live="off">${String(state2.pomodoroMinutes).padStart(2, "0")}:00 ${t2("focus")}</div>
                    <div id="timer-notice" class="calm-notice" role="status" aria-live="polite" hidden>
                      <span id="timer-notice-text"></span>
                      <button type="button" data-dismiss="timer-notice" data-i18n-label="closeNotice" aria-label="${t2("closeNotice")}" data-i18n="close">${t2("close")}</button>
                    </div>
                    ${toggleRow(state2, t2, { labelKey: "timerTone", setting: "timerSound", ariaKey: "enableTimerTone" })}
                  </div>

                  <div class="section-label" data-i18n="summaryStructure">${t2("summaryStructure")}</div>
                  ${toggleRow(state2, t2, { labelKey: "showOutline", setting: "summaryMode", ariaKey: "showOutline" })}
                  <div id="page-outline" class="page-outline" hidden></div>
                  ${toggleRow(state2, t2, { labelKey: "collapsibleParagraphs", setting: "collapseLongParagraphs", ariaKey: "collapsibleParagraphs" })}

                  <div class="section-label" data-i18n="calmAppearance">${t2("calmAppearance")}</div>
                  ${selectRow(state2, t2, {
      id: "color-theme",
      labelKey: "colorScheme",
      setting: "colorTheme",
      ariaKey: "colorScheme",
      options: [
        { value: "normal", labelKey: "default" },
        { value: "soft", labelKey: "muted" },
        { value: "sepia", labelKey: "sepia" },
        { value: "dark", labelKey: "dark" },
        { value: "cream", labelKey: "cream" },
        { value: "lightblue", labelKey: "lightBlue" }
      ]
    })}
                  ${toggleRow(state2, t2, { labelKey: "reduceSaturation", setting: "reducedSaturation", ariaKey: "reduceSaturation" })}
                  ${toggleRow(state2, t2, { labelKey: "calmNotices", setting: "calmNotifications", ariaKey: "enableCalmNotices" })}
                </div>
              </details>
            </div>
            <button id="reset-all" class="reset-all-btn" type="button" data-i18n="resetEverything">${t2("resetEverything")}</button>
          </div>
        </div>
      </div>
      <div id="reading-progress" class="reading-progress" role="progressbar" data-i18n-label="readingProgress" aria-label="${t2("readingProgress")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="${t2("readingProgressPercentAria", { percent: 0 })}">
        <div class="reading-progress-fill" id="reading-progress-fill"></div>
        <span class="reading-progress-label" id="reading-progress-label">${t2("readingProgressLabel")}</span>
      </div>
      <div id="focus-mask-overlay" class="focus-mask-overlay" aria-hidden="true"></div>
      <div id="reading-ruler" class="reading-ruler" aria-hidden="true"></div>
      <div id="reading-magnifier" class="reading-magnifier" aria-hidden="true">
        <span class="reading-magnifier-title" data-i18n="magnifierTitle">${t2("magnifierTitle")}</span>
        <div id="reading-magnifier-viewport" class="reading-magnifier-viewport">
          <div id="reading-magnifier-content" class="reading-magnifier-content"></div>
        </div>
      </div>
    `;
  }
  var SYSTEM_FONT, ATKINSON_FONT, LEXEND_FONT, OPEN_DYSLEXIC_FONT, FONT_OPTIONS, DYSLEXIA_FONT_OPTIONS, ADHD_FONT_OPTIONS, ALIGN_OPTIONS;
  var init_panel = __esm({
    "src/ui/panel.ts"() {
      "use strict";
      SYSTEM_FONT = { value: "system", labelKey: "system" };
      ATKINSON_FONT = { value: "atkinson", labelKey: "fontAtkinson" };
      LEXEND_FONT = { value: "lexend", labelKey: "fontLexend" };
      OPEN_DYSLEXIC_FONT = {
        value: "opendyslexic",
        labelKey: "fontOpenDyslexic"
      };
      FONT_OPTIONS = [SYSTEM_FONT, ATKINSON_FONT, LEXEND_FONT, OPEN_DYSLEXIC_FONT];
      DYSLEXIA_FONT_OPTIONS = [SYSTEM_FONT, OPEN_DYSLEXIC_FONT, LEXEND_FONT, ATKINSON_FONT];
      ADHD_FONT_OPTIONS = [SYSTEM_FONT, OPEN_DYSLEXIC_FONT, ATKINSON_FONT, LEXEND_FONT];
      ALIGN_OPTIONS = [
        { value: "standard", labelKey: "default" },
        { value: "left", labelKey: "left" },
        { value: "center", labelKey: "centered" }
      ];
    }
  });

  // src/ui/controls.ts
  function setupControls(ctx, hooks) {
    const { shadow } = ctx;
    ctx.shadow.querySelector("#language-select")?.addEventListener("change", (event) => {
      const value = event.currentTarget.value;
      setSetting("language", value === "de" || value === "en" ? value : "auto");
      hooks.onLanguageChange(getState().language);
    });
    shadow.querySelectorAll(".profile-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const profile = button.dataset.profile;
        if (!profile) return;
        const preset = PROFILE_PRESETS[profile];
        const state2 = getState();
        if (preset) {
          if (state2.profile !== profile) {
            const previous = state2.profile ? PROFILE_PRESETS[state2.profile] : void 0;
            if (previous) {
              Object.keys(previous).forEach((key) => {
                Object.assign(state2, { [key]: DEFAULTS[key] });
              });
            }
            state2.profile = profile;
          }
          Object.assign(state2, preset);
        } else {
          const previous = state2.profile ? PROFILE_PRESETS[state2.profile] : void 0;
          if (previous) {
            Object.keys(previous).forEach((key) => {
              Object.assign(state2, { [key]: DEFAULTS[key] });
            });
          }
          state2.profile = state2.profile === profile ? null : profile;
        }
        let scrollTarget = null;
        shadow.querySelectorAll("[data-profile-settings]").forEach((details) => {
          details.toggleAttribute("open", details.dataset.profileSettings === "general" || details.dataset.profileSettings === profile);
          if (details.hasAttribute("open")) scrollTarget = details;
        });
        hooks.applyChange();
        if (preset) hooks.onPresetApplied(scrollTarget);
      });
    });
    shadow.querySelector("#reset-all")?.addEventListener("click", hooks.onReset);
    shadow.querySelectorAll("button[data-speech]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.speech;
        if (action === "play" || action === "pause" || action === "stop") hooks.onSpeech(action);
      });
    });
    shadow.querySelectorAll("button[data-timer]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.timer;
        if (action === "start" || action === "pause" || action === "reset") hooks.onTimer(action);
      });
    });
    shadow.querySelector('[data-dismiss="timer-notice"]')?.addEventListener("click", hooks.onDismissNotice);
    shadow.querySelectorAll(".contrast-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.contrast;
        if (value === "normal" || value === "dark" || value === "light" || value === "high") {
          setSetting("contrast", value);
          hooks.applyChange();
        }
      });
    });
    shadow.querySelectorAll(".stepper-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const [rawKey, action] = (button.dataset.action ?? "").split("-");
        if (rawKey !== "textSize" && rawKey !== "lineHeight" && rawKey !== "letterSpacing") return;
        const key = rawKey;
        const limits = STEPPERS[key];
        const current = getState()[key];
        if (action === "reset") setSetting(key, DEFAULTS[key]);
        else if (action === "up") setSetting(key, Math.min(current + limits.step, limits.max));
        else if (action === "down") setSetting(key, Math.max(current - limits.step, limits.min));
        else return;
        hooks.applyChange();
      });
    });
    shadow.querySelectorAll(".align-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.align;
        if (value === "standard" || value === "left" || value === "center") {
          setSetting("textAlign", value);
          hooks.applyChange();
        }
      });
    });
    shadow.querySelectorAll("[data-setting]").forEach((input) => {
      const updateSetting = () => {
        const key = input.dataset.setting;
        if (!key) return;
        if (input instanceof HTMLInputElement && (input.type === "range" || input.type === "number")) {
          const numeric = Number(input.value);
          const min = Number(input.min) || numeric;
          const max = Number(input.max) || numeric;
          setValidatedSetting(key, Math.min(max, Math.max(min, numeric)));
        } else {
          setValidatedSetting(key, input.value);
        }
        if (key === "pomodoroMinutes" || key === "breakMinutes") hooks.onTimerSettingChange();
        hooks.applyChange();
      };
      input.addEventListener(input instanceof HTMLInputElement && input.type === "range" ? "input" : "change", updateSetting);
    });
    shadow.querySelectorAll("button.toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.toggle;
        if (!key) return;
        toggleBooleanSetting(key);
        if (key === "readingRuler" && !getState().readingRuler) setSetting("focusMode", false);
        hooks.applyChange();
      });
    });
  }
  var init_controls = __esm({
    "src/ui/controls.ts"() {
      "use strict";
      init_config();
      init_state();
      init_accessibility();
    }
  });

  // src/ui/tabs.ts
  function setupTabs(shadow) {
    const tabButtons = Array.from(shadow.querySelectorAll("button.tab"));
    const panels = Array.from(shadow.querySelectorAll(".tab-panel"));
    function switchTab(button) {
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
        if (event.key === "ArrowLeft") next = (index - 1 + tabButtons.length) % tabButtons.length;
        if (next >= 0) {
          event.preventDefault();
          tabButtons[next].focus();
          switchTab(tabButtons[next]);
        }
      });
    });
    return {
      switchTab(id) {
        const button = shadow.getElementById(id);
        if (button instanceof HTMLButtonElement) switchTab(button);
      }
    };
  }
  var init_tabs = __esm({
    "src/ui/tabs.ts"() {
      "use strict";
    }
  });

  // src/ui/theme.ts
  function setupWidgetTheme(host, getState2) {
    const systemScheme = window.matchMedia?.("(prefers-color-scheme: dark)") ?? null;
    function update() {
      const dark = getState2().widgetTheme === "dark" || getState2().widgetTheme === "system" && !!systemScheme?.matches;
      host.toggleAttribute("data-dark-theme", dark);
    }
    if (systemScheme?.addEventListener) {
      systemScheme.addEventListener("change", update);
    } else if (systemScheme?.addListener) {
      systemScheme.addListener(update);
    }
    return { update };
  }
  var init_theme = __esm({
    "src/ui/theme.ts"() {
      "use strict";
    }
  });

  // src/ui/widget.ts
  function get(root, selector) {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`Accessibility widget element missing: ${selector}`);
    return element;
  }
  function createWidget(globalStyles, motion) {
    document.getElementById(CONFIG.widgetId)?.remove();
    const host = document.createElement("div");
    host.id = CONFIG.widgetId;
    host.style.cssText = "position:fixed;bottom:20px;left:20px;z-index:999999;";
    host.toggleAttribute("data-reduced-motion", motion.shouldReduceMotion());
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const language = () => detectLanguage(getState().language);
    const t2 = (key, params) => t(key, params, language());
    const ctx = {
      host,
      shadow,
      getState,
      language,
      t: t2,
      save: saveState,
      motion,
      globalStyles
    };
    shadow.innerHTML = buildPanelMarkup(getState(), t2);
    get(shadow, "#a11y-widget-style").textContent = widgetCSS();
    applyTranslations(shadow, language());
    host.lang = language();
    setSaveStatusHandler((success) => {
      const status = shadow.getElementById("save-status");
      if (!status) return;
      status.textContent = t2(success ? "saved" : "saveFailed");
      status.classList.remove("error");
      status.classList.toggle("visible", true);
      if (!success) status.classList.add("error");
    });
    const trigger = get(shadow, "#a11y-trigger");
    const panel = get(shadow, "#a11y-panel");
    const wrapper = get(shadow, "#wrapper");
    const languageSelect = get(shadow, "#language-select");
    const progress = createReadingProgress(
      get(shadow, "#reading-progress"),
      get(shadow, "#reading-progress-fill"),
      get(shadow, "#reading-progress-label"),
      getState,
      t2
    );
    const focusMask = createFocusMode(get(shadow, "#focus-mask-overlay"));
    const ruler = createReadingRuler(get(shadow, "#reading-ruler"), focusMask, getState);
    const magnifier = createReadingMagnifier(
      get(shadow, "#reading-magnifier"),
      get(shadow, "#reading-magnifier-viewport"),
      get(shadow, "#reading-magnifier-content"),
      getState
    );
    const readingTime = createReadingTime(
      get(shadow, "#reading-time-row"),
      get(shadow, "#reading-time"),
      getState,
      t2
    );
    const pomodoro = createPomodoro(
      {
        controls: get(shadow, "#timer-controls"),
        status: get(shadow, "#timer-status"),
        notice: get(shadow, "#timer-notice"),
        noticeText: get(shadow, "#timer-notice-text")
      },
      getState,
      t2
    );
    const bionic = createBionicReading();
    const collapsible = createCollapsibleParagraphs(getState);
    const outline = createPageOutline(get(shadow, "#page-outline"), getState, motion);
    const dynamic = createDynamicContent({
      getState,
      motion,
      bionic,
      collapsible,
      outline,
      readingTime
    });
    const speech = createTextToSpeech(
      get(shadow, "#speech-status"),
      getState,
      t2,
      dynamic.getCurrentParagraph
    );
    const tabs = setupTabs(shadow);
    const theme = setupWidgetTheme(host, getState);
    function refreshDynamicText() {
      pomodoro.refreshText();
      readingTime.refreshText();
      progress.refreshText();
      speech.refreshText();
      globalStyles.apply();
    }
    function syncUI() {
      theme.update();
      shadow.querySelectorAll(".profile-btn").forEach((button) => {
        button.classList.toggle("active", button.dataset.profile === getState().profile);
      });
      shadow.querySelectorAll(".contrast-btn").forEach((button) => {
        const active = button.dataset.contrast === getState().contrast;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      shadow.querySelectorAll(".stepper-value").forEach((value) => {
        const key = value.id.replace("-val", "");
        value.textContent = `${getState()[key]}%`;
      });
      shadow.querySelectorAll(".align-btn").forEach((button) => {
        const active = button.dataset.align === getState().textAlign;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      shadow.querySelectorAll("button.toggle").forEach((button) => {
        const key = button.dataset.toggle;
        const on = !!getState()[key];
        button.setAttribute("aria-checked", String(on));
        button.classList.toggle("on", on);
      });
      shadow.querySelectorAll("[data-setting]").forEach((input) => {
        const key = input.dataset.setting;
        input.value = String(getState()[key]);
        shadow.querySelectorAll(`[data-value-for="${key}"]`).forEach((output) => {
          output.textContent = key === "speechRate" ? `${Number(getState()[key]).toFixed(1)}×` : `${String(getState()[key])}%`;
        });
      });
      readingTime.sync();
      pomodoro.sync();
      progress.update();
      magnifier.sync();
      ruler.update();
      dynamic.update();
      speech.syncHighlight();
    }
    function applyChange() {
      syncUI();
      globalStyles.apply();
      ctx.save();
    }
    setupControls(ctx, {
      applyChange,
      onLanguageChange: () => {
        const current = language();
        host.lang = current;
        setDocumentLanguage(current);
        languageSelect.value = getState().language;
        applyTranslations(shadow, current);
        refreshDynamicText();
        ctx.save();
      },
      onReset: () => {
        speech.stop();
        resetState();
        pomodoro.reset();
        languageSelect.value = getState().language;
        host.lang = language();
        applyTranslations(shadow, language());
        pomodoro.refreshText();
        readingTime.refreshText();
        syncUI();
        globalStyles.apply();
        ctx.save();
      },
      onPresetApplied: (scrollTarget) => {
        tabs.switchTab("btn-reading");
        if (!scrollTarget) return;
        window.requestAnimationFrame(() => {
          scrollTarget.scrollIntoView({
            block: "nearest",
            behavior: motion.shouldReduceMotion() ? "auto" : "smooth"
          });
        });
      },
      onSpeech: (action) => {
        if (action === "play") speech.start();
        if (action === "pause") speech.pause();
        if (action === "stop") speech.stop();
      },
      onTimer: (action) => {
        if (action === "start") pomodoro.start();
        if (action === "pause") pomodoro.pause();
        if (action === "reset") pomodoro.reset();
      },
      onTimerSettingChange: () => {
        pomodoro.resetAfterSettingsChange();
        pomodoro.updateDisplay();
      },
      onDismissNotice: () => pomodoro.hideNotice()
    });
    let panelOpen = false;
    function openPanel() {
      panelOpen = true;
      panel.classList.remove("hidden");
      trigger.setAttribute("aria-expanded", "true");
      trigger.setAttribute("data-i18n-label", "closeSettings");
      trigger.setAttribute("aria-label", t2("closeSettings"));
      panel.focus();
    }
    function closePanel() {
      panelOpen = false;
      panel.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("data-i18n-label", "openSettings");
      trigger.setAttribute("aria-label", t2("openSettings"));
      trigger.focus();
    }
    trigger.addEventListener("click", () => panelOpen ? closePanel() : openPanel());
    get(shadow, "#a11y-close").addEventListener("click", closePanel);
    document.addEventListener("click", (event) => {
      if (panelOpen && !event.composedPath().includes(wrapper)) closePanel();
    });
    shadow.addEventListener("keydown", (event) => {
      if (event instanceof KeyboardEvent && event.key === "Escape" && panelOpen) closePanel();
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key !== "Tab" || !panelOpen) return;
      const focusable = Array.from(
        panel.querySelectorAll('button:not([disabled]), [tabindex="0"]')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && shadow.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && shadow.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    let pointerFrame = 0;
    let pendingPointer = null;
    function handlePointerPosition(event) {
      pendingPointer = { x: event.clientX, y: event.clientY, target: event.target };
      if (pointerFrame) return;
      pointerFrame = window.requestAnimationFrame(() => {
        pointerFrame = 0;
        const pointer = pendingPointer;
        pendingPointer = null;
        if (!pointer) return;
        if (getState().readingRuler || getState().focusMode) {
          ruler.position(pointer.x, pointer.y);
        }
        if (getState().highlightParagraph) {
          dynamic.updateParagraphHighlight(pointer.target);
        }
        readingTime.updateScope(pointer.target);
        if (getState().readingMagnifier) magnifier.update(pointer.x, pointer.y);
      });
    }
    document.addEventListener("pointermove", handlePointerPosition, { passive: true });
    document.addEventListener("pointerdown", handlePointerPosition, { passive: true });
    document.addEventListener("focusin", (event) => {
      if (!(event.target instanceof Element)) return;
      const bounds = event.target.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2;
      const y = bounds.top + bounds.height / 2;
      if (getState().readingRuler || getState().focusMode) ruler.position(x, y);
      if (getState().highlightParagraph) dynamic.updateParagraphHighlight(event.target);
      readingTime.updateScope(event.target);
      if (getState().readingMagnifier) magnifier.update(x, y);
    });
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const paragraph = event.target.closest("p.a11y-collapsible");
      if (!paragraph || event.target.closest("a, button, input, select, textarea")) return;
      collapsible.toggle(paragraph);
    });
    document.addEventListener("keydown", (event) => {
      if (!(event.target instanceof Element) || !event.target.matches("p.a11y-collapsible")) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      collapsible.toggle(event.target);
    });
    document.addEventListener("keydown", ruler.step);
    window.addEventListener("scroll", () => {
      progress.update();
      ruler.update();
      magnifier.sync();
    }, { passive: true });
    window.addEventListener("resize", () => {
      progress.update();
      ruler.update();
      magnifier.sync();
    });
    onMotionPreferenceChange(() => {
      motion.applyGlobal();
      dynamic.update();
    });
    syncUI();
  }
  var init_widget2 = __esm({
    "src/ui/widget.ts"() {
      "use strict";
      init_config();
      init_events();
      init_language();
      init_state();
      init_bionic_reading();
      init_page_outline();
      init_dynamic_content();
      init_focus_mode();
      init_pomodoro();
      init_reading_magnifier();
      init_reading_progress();
      init_reading_ruler();
      init_reading_time();
      init_text_to_speech();
      init_i18n();
      init_widget();
      init_panel();
      init_controls();
      init_tabs();
      init_theme();
    }
  });

  // src/index.ts
  var require_index = __commonJS({
    "src/index.ts"() {
      init_config();
      init_events();
      init_language();
      init_state();
      init_motion_reduction();
      init_text_adjustments();
      init_i18n();
      init_widget2();
      function init() {
        loadState();
        const translator = (key, params) => t(key, params, detectLanguage(getState().language));
        const motion = createMotionReduction(
          getState,
          () => document.getElementById(CONFIG.widgetId)
        );
        const globalStyles = createGlobalStyles(getState, translator, motion);
        const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
        const handleMotionPreferenceChange = () => {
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
      }
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
      } else {
        init();
      }
    }
  });
  require_index();
})();
