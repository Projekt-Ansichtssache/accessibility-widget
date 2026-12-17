import { CONFIG } from "../core/config";
import { createContrastAdjustments } from "./contrast";
import { buildGlobalCSS } from "../styles/global";
import { updateReadingFontStylesheet } from "../styles/fonts";
import type {
  GlobalStyleController,
  MotionController,
  Translator,
  WidgetState,
} from "../types";

interface OriginalTextStyle {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  inline: Record<string, string>;
  priority: Record<string, string>;
}

const PROFILE_CLASSES = [
  "a11y-profile-vision",
  "a11y-profile-dyslexie",
  "a11y-profile-adhs",
  "a11y-profile-motor",
  "a11y-profile-kognitiv",
  "a11y-profile-epilepsie",
];

const CONTRAST_CLASSES = [
  "a11y-contrast-normal",
  "a11y-contrast-dark",
  "a11y-contrast-light",
  "a11y-contrast-high",
];

/** Applies all page-wide CSS adjustments and keeps the injected stylesheet in sync. */
export function createGlobalStyles(
  getState: () => WidgetState,
  t: Translator,
  motion: MotionController,
): GlobalStyleController {
  const contrast = createContrastAdjustments(getState);
  const originalTextStyles = new Map<HTMLElement, OriginalTextStyle>();
  let styleElement: HTMLStyleElement | null = null;

  function restoreTextStyles(): void {
    originalTextStyles.forEach((original, element) => {
      ["font-size", "line-height", "letter-spacing"].forEach((property) => {
        const value = original.inline[property];
        if (value)
          element.style.setProperty(
            property,
            value,
            original.priority[property],
          );
        else element.style.removeProperty(property);
      });
    });
    originalTextStyles.clear();
  }

  function applyTextAdjustments(root: Node = document.body): void {
    const state = getState();
    const active =
      state.textSize !== 100 ||
      state.lineHeight !== 100 ||
      state.letterSpacing !== 100;

    if (!active) {
      restoreTextStyles();
      return;
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const element = node.parentElement;
        if (
          !node.nodeValue?.trim() ||
          !element ||
          element.closest(`#${CONFIG.widgetId}, script, style, noscript`)
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textElements = new Set<HTMLElement>();
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (parent instanceof HTMLElement) textElements.add(parent);
    }

    textElements.forEach((element) => {
      if (originalTextStyles.has(element)) return;
      const computed = getComputedStyle(element);
      let inheritedStyles:
        | { original: OriginalTextStyle; computed: CSSStyleDeclaration }
        | undefined;
      let ancestor = element.parentElement;
      while (ancestor && !inheritedStyles) {
        const original = originalTextStyles.get(ancestor);
        if (original)
          inheritedStyles = { original, computed: getComputedStyle(ancestor) };
        ancestor = ancestor.parentElement;
      }
      const inheritedOriginal = inheritedStyles?.original;
      const inheritedComputed = inheritedStyles?.computed;
      const currentFontSize =
        parseFloat(computed.fontSize) || inheritedOriginal?.fontSize || 16;
      const fontSize =
        inheritedOriginal &&
        inheritedComputed &&
        computed.fontSize === inheritedComputed.fontSize
          ? inheritedOriginal.fontSize
          : currentFontSize;
      const currentLineHeight =
        computed.lineHeight === "normal"
          ? fontSize * 1.5
          : parseFloat(computed.lineHeight);
      const lineHeight =
        inheritedOriginal &&
        inheritedComputed &&
        computed.lineHeight === inheritedComputed.lineHeight
          ? inheritedOriginal.lineHeight
          : currentLineHeight;
      const currentLetterSpacing =
        computed.letterSpacing === "normal"
          ? 0
          : parseFloat(computed.letterSpacing);
      const letterSpacing =
        inheritedOriginal &&
        inheritedComputed &&
        computed.letterSpacing === inheritedComputed.letterSpacing
          ? inheritedOriginal.letterSpacing
          : currentLetterSpacing;
      originalTextStyles.set(element, {
        fontSize,
        lineHeight: Number.isFinite(lineHeight) ? lineHeight : fontSize * 1.5,
        letterSpacing: Number.isFinite(letterSpacing) ? letterSpacing : 0,
        inline: {
          "font-size": element.style.getPropertyValue("font-size"),
          "line-height": element.style.getPropertyValue("line-height"),
          "letter-spacing": element.style.getPropertyValue("letter-spacing"),
        },
        priority: {
          "font-size": element.style.getPropertyPriority("font-size"),
          "line-height": element.style.getPropertyPriority("line-height"),
          "letter-spacing": element.style.getPropertyPriority("letter-spacing"),
        },
      });
    });

    originalTextStyles.forEach((original, element) => {
      element.style.setProperty(
        "font-size",
        `${(original.fontSize * state.textSize) / 100}px`,
        "important",
      );
      if (state.lineHeight === 100) {
        const value = original.inline["line-height"];
        if (value)
          element.style.setProperty(
            "line-height",
            value,
            original.priority["line-height"],
          );
        else element.style.removeProperty("line-height");
      } else {
        element.style.setProperty(
          "line-height",
          `${(original.lineHeight * state.lineHeight) / 100}px`,
          "important",
        );
      }
      if (state.letterSpacing === 100) {
        const value = original.inline["letter-spacing"];
        if (value) {
          element.style.setProperty(
            "letter-spacing",
            value,
            original.priority["letter-spacing"],
          );
        } else {
          element.style.removeProperty("letter-spacing");
        }
      } else {
        const spacing =
          original.letterSpacing +
          (state.letterSpacing / 100 - 1) * 0.5 * original.fontSize;
        element.style.setProperty(
          "letter-spacing",
          `${Number(spacing.toFixed(2))}px`,
          "important",
        );
      }
    });
  }

  function ensureStyleElement(): HTMLStyleElement {
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.id = "a11y-global-styles";
      document.head.appendChild(styleElement);
    }
    return styleElement;
  }

  function apply(): void {
    const state = getState();
    ensureStyleElement().textContent = buildGlobalCSS(state, t);
    updateReadingFontStylesheet(state.readingFont);
    applyTextAdjustments();

    const htmlRoot = document.documentElement;
    htmlRoot.classList.toggle(
      "a11y-active",
      state.textSize !== 100 ||
        state.lineHeight !== 100 ||
        state.letterSpacing !== 100,
    );

    document.body.classList.remove(...PROFILE_CLASSES);
    if (state.profile)
      document.body.classList.add(`a11y-profile-${state.profile}`);
    document.body.classList.toggle("a11y-large-targets", state.largeTargets);
    document.body.classList.toggle(
      "a11y-keyboard-navigation",
      state.keyboardNavigation,
    );

    htmlRoot.classList.remove(...CONTRAST_CLASSES);
    htmlRoot.classList.add(`a11y-contrast-${state.contrast}`);
    htmlRoot.classList.toggle("a11y-link-highlight", !!state.linkHighlight);
    htmlRoot.classList.toggle("a11y-grayscale", !!state.grayscale);
    htmlRoot.classList.toggle(
      "a11y-page-filter",
      state.profile === "vision" ||
        state.grayscale ||
        ["soft", "sepia", "dark"].includes(state.colorTheme) ||
        state.reducedSaturation,
    );
    contrast.apply();

    document.body.classList.remove("a11y-align-left", "a11y-align-center");
    if (state.textAlign !== "standard") {
      document.body.classList.add(`a11y-align-${state.textAlign}`);
    }

    document.body.classList.toggle(
      "a11y-heading-highlight",
      !!state.headingHighlight,
    );
    document.body.classList.toggle("a11y-focus-mode", !!state.focusMode);
    document.body.classList.toggle(
      "a11y-reduce-distractions",
      !!state.reduceDistractions,
    );
    document.body.classList.toggle(
      "a11y-hide-distractions",
      !!state.hideDistractions,
    );
    document.body.classList.toggle("a11y-bionic", !!state.bionicReading);
    document.body.classList.toggle(
      "a11y-limit-width",
      !!state.constrainLineWidth,
    );
    document.body.classList.toggle(
      "a11y-highlight-paragraph",
      !!state.highlightParagraph,
    );
    document.body.classList.toggle(
      "a11y-font-atkinson",
      state.readingFont === "atkinson",
    );
    document.body.classList.toggle(
      "a11y-font-lexend",
      state.readingFont === "lexend",
    );
    document.body.classList.toggle(
      "a11y-font-opendyslexic",
      state.readingFont === "opendyslexic",
    );
    document.body.classList.toggle(
      "a11y-word-spacing",
      state.wordSpacing !== 100,
    );
    document.body.classList.toggle(
      "a11y-background-cream",
      state.colorTheme === "cream",
    );
    document.body.classList.toggle(
      "a11y-background-lightblue",
      state.colorTheme === "lightblue",
    );
    document.body.classList.toggle(
      "a11y-collapse-long",
      !!state.collapseLongParagraphs,
    );
    htmlRoot.classList.remove("a11y-large-cursor");

    motion.applyGlobal();
  }

  function applyDynamic(root: Node): void {
    const state = getState();
    if (
      state.textSize === 100 &&
      state.lineHeight === 100 &&
      state.letterSpacing === 100
    )
      return;
    applyTextAdjustments(root);
  }

  return { apply, applyDynamic };
}
