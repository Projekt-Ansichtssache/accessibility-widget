import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

type RGBColor = [number, number, number];

interface OriginalStyle {
  borderColor: string;
  borderPriority: string;
  contrastColor: string;
  contrastPriority: string;
  contrastLinkColor: string;
  contrastLinkPriority: string;
  contrastOutline: string;
  contrastOutlinePriority: string;
  textStroke: string;
  textStrokePriority: string;
  paintOrder: string;
  paintOrderPriority: string;
  textShadow: string;
  textShadowPriority: string;
}

interface ColorLayer {
  color: RGBColor;
  alpha: number;
}

interface BackgroundSample {
  color: RGBColor;
  hasImage: boolean;
}

const CONTRAST_TARGETS = `body, body > :not(#${CONFIG.widgetId}), body > :not(#${CONFIG.widgetId}) *`;
const CONTRAST_COLOR_PROPERTY = "--a11y-high-contrast-color";
const CONTRAST_LINK_COLOR_PROPERTY = "--a11y-high-contrast-link-color";
const CONTRAST_OUTLINE_PROPERTY = "--a11y-high-contrast-outline-color";
const TEXT_CONTAINER_TAGS = new Set([
  "A",
  "BUTTON",
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "LABEL",
  "OPTION",
  "P",
  "LI",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "SPAN",
  "STRONG",
  "EM",
  "SMALL",
  "TD",
  "TH",
]);

function parseColor(value: string): ColorLayer | null {
  const hex = value.match(/^#([0-9a-f]{3,8})$/i)?.[1];
  if (hex) {
    const expanded =
      hex.length === 3 || hex.length === 4
        ? Array.from(hex, (character) => character + character).join("")
        : hex;
    if (expanded.length === 6 || expanded.length === 8) {
      return {
        color: [
          parseInt(expanded.slice(0, 2), 16),
          parseInt(expanded.slice(2, 4), 16),
          parseInt(expanded.slice(4, 6), 16),
        ],
        alpha:
          expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1,
      };
    }
    return null;
  }

  const channels = value.match(/[\d.]+/g)?.map(Number);
  if (!channels || channels.length < 3) return null;
  return {
    color: [channels[0], channels[1], channels[2]],
    alpha: channels.length > 3 ? Math.max(0, Math.min(1, channels[3])) : 1,
  };
}

function relativeLuminance(color: RGBColor): number {
  const linear = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrastRatio(first: RGBColor, second: RGBColor): number {
  const luminances = [relativeLuminance(first), relativeLuminance(second)].sort(
    (a, b) => b - a,
  );
  return (luminances[0] + 0.05) / (luminances[1] + 0.05);
}

/** Picks black or white for the highest readable contrast against the background. */
export function getHighContrastPalette(background: RGBColor): {
  foreground: string;
  outline: string;
} {
  const black: RGBColor = [0, 0, 0];
  const white: RGBColor = [255, 255, 255];
  const useBlack =
    contrastRatio(black, background) >= contrastRatio(white, background);
  return useBlack
    ? { foreground: "#000000", outline: "#ffffff" }
    : { foreground: "#ffffff", outline: "#000000" };
}

/** Estimates the color of a CSS gradient from the colors in its stops. */
function sampleGradient(backgroundImage: string): ColorLayer | null {
  if (!backgroundImage.includes("gradient(")) return null;
  const colorValues =
    backgroundImage.match(/rgba?\([^)]*\)|#[\da-f]{3,8}\b/gi) ?? [];
  const colors = colorValues
    .map(parseColor)
    .filter((layer): layer is ColorLayer => layer !== null);
  if (colors.length === 0) return null;

  return {
    color: [0, 1, 2].map((channel) =>
      Math.round(
        colors.reduce((sum, layer) => sum + layer.color[channel], 0) /
          colors.length,
      ),
    ) as RGBColor,
    alpha: colors.reduce((sum, layer) => sum + layer.alpha, 0) / colors.length,
  };
}

/** Computes accessible complementary text and border colors for high contrast. */
export function createContrastAdjustments(getState: () => WidgetState) {
  const surfaces = new Map<HTMLElement, { value: string; priority: string }>();

  function restoreSurfaces(): void {
    surfaces.forEach(({ value, priority }, element) => {
      if (value) element.style.setProperty("background-color", value, priority);
      else element.style.removeProperty("background-color");
    });
    surfaces.clear();
  }

  function adjustSurfaces(mode: "dark" | "light"): void {
    const text: RGBColor = mode === "dark" ? [255, 255, 255] : [0, 0, 0];
    const surface = mode === "dark" ? "#121212" : "#ffffff";

    [
      document.documentElement,
      ...Array.from(document.querySelectorAll<HTMLElement>(CONTRAST_TARGETS)),
    ].forEach((element) => {
      if (surfaces.has(element)) return;
      const layer = parseColor(getComputedStyle(element).backgroundColor);
      if (!layer || layer.alpha <= 0.3) return;
      if (contrastRatio(text, layer.color) >= 7) return;

      surfaces.set(element, {
        value: element.style.getPropertyValue("background-color"),
        priority: element.style.getPropertyPriority("background-color"),
      });
      element.style.setProperty("background-color", surface, "important");
    });
  }
  const originals = new Map<HTMLElement, OriginalStyle>();
  const sampledImages = new WeakMap<
    HTMLImageElement,
    { src: string; color: ColorLayer | null }
  >();
  const watchedImages = new WeakSet<HTMLImageElement>();
  const requestedBackgroundImages = new Map<string, HTMLImageElement>();
  const resolvedBackgroundImages = new Map<string, HTMLImageElement | null>();
  let canvas: HTMLCanvasElement | null = null;
  let context: CanvasRenderingContext2D | null = null;
  let imageSamplesForApply = new Map<string, ColorLayer | null>();
  let watching = false;
  let observer: MutationObserver | null = null;
  let refreshTimer: number | null = null;

  function restoreElement(element: HTMLElement, original: OriginalStyle): void {
    if (original.borderColor) {
      element.style.setProperty(
        "border-color",
        original.borderColor,
        original.borderPriority,
      );
    } else {
      element.style.removeProperty("border-color");
    }

    if (original.contrastColor) {
      element.style.setProperty(
        CONTRAST_COLOR_PROPERTY,
        original.contrastColor,
        original.contrastPriority,
      );
    } else {
      element.style.removeProperty(CONTRAST_COLOR_PROPERTY);
    }

    if (original.contrastLinkColor) {
      element.style.setProperty(
        CONTRAST_LINK_COLOR_PROPERTY,
        original.contrastLinkColor,
        original.contrastLinkPriority,
      );
    } else {
      element.style.removeProperty(CONTRAST_LINK_COLOR_PROPERTY);
    }

    if (original.contrastOutline) {
      element.style.setProperty(
        CONTRAST_OUTLINE_PROPERTY,
        original.contrastOutline,
        original.contrastOutlinePriority,
      );
    } else {
      element.style.removeProperty(CONTRAST_OUTLINE_PROPERTY);
    }

    for (const [property, value, priority] of [
      ["-webkit-text-stroke", original.textStroke, original.textStrokePriority],
      ["paint-order", original.paintOrder, original.paintOrderPriority],
      ["text-shadow", original.textShadow, original.textShadowPriority],
    ]) {
      if (value) element.style.setProperty(property, value, priority);
      else element.style.removeProperty(property);
    }
  }

  function restore(): void {
    restoreSurfaces();
    stopWatching();
    originals.forEach((original, element) => {
      if (element.isConnected) restoreElement(element, original);
    });
    originals.clear();
  }

  function sampleImage(
    image: HTMLImageElement,
    point?: { x: number; y: number },
  ): ColorLayer | null {
    const src = image.currentSrc || image.src;
    const cached = sampledImages.get(image);
    if (!point && cached?.src === src) return cached.color;
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) {
      if (!watchedImages.has(image)) {
        watchedImages.add(image);
        image.addEventListener(
          "load",
          () => {
            sampledImages.delete(image);
            if (["dark", "light", "high"].includes(getState().contrast))
              apply();
          },
          { once: true },
        );
      }
      return null;
    }

    canvas ??= document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context)
      throw new Error(
        "Unable to create a canvas context for contrast sampling.",
      );

    let color: ColorLayer | null;
    try {
      if (point) {
        context.drawImage(image, point.x, point.y, 1, 1, 0, 0, 1, 1);
      } else {
        context.drawImage(image, 0, 0, 1, 1);
      }
      const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
      color = { color: [red, green, blue], alpha: alpha / 255 };
    } catch (error) {
      if (error instanceof DOMException && error.name === "SecurityError") {
        color = null;
      } else {
        throw error;
      }
    }

    if (!point) sampledImages.set(image, { src, color });
    return color;
  }

  function getBackgroundImagePoint(
    element: Element,
    x: number,
    y: number,
    image: HTMLImageElement,
  ): { x: number; y: number } | null {
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const style = getComputedStyle(element);
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    let positionValue: string;
    let repeat = "no-repeat";

    if (element.tagName === "IMG") {
      const fit = style.objectFit ?? "fill";
      if (fit !== "fill" && fit !== "none") {
        const scale =
          fit === "cover"
            ? Math.max(rect.width / width, rect.height / height)
            : Math.min(rect.width / width, rect.height / height);
        const fittedScale = fit === "scale-down" ? Math.min(1, scale) : scale;
        width *= fittedScale;
        height *= fittedScale;
      } else if (fit === "fill") {
        width = rect.width;
        height = rect.height;
      }
      positionValue = style.objectPosition ?? "50% 50%";
    } else {
      const size = style.backgroundSize?.split(",")[0]?.trim() ?? "auto";
      const sizeParts = size.split(/\s+/);
      if (size === "cover" || size === "contain") {
        const scale =
          size === "cover"
            ? Math.max(rect.width / width, rect.height / height)
            : Math.min(rect.width / width, rect.height / height);
        width *= scale;
        height *= scale;
      } else if (sizeParts.length > 0) {
        const resolveSize = (
          value: string,
          available: number,
          natural: number,
        ) => {
          if (value === "auto") return natural;
          if (value.endsWith("%")) return (available * parseFloat(value)) / 100;
          if (value.endsWith("px")) return parseFloat(value);
          return natural;
        };
        const naturalWidth = image.naturalWidth;
        const naturalHeight = image.naturalHeight;
        width = resolveSize(sizeParts[0], rect.width, width);
        height = resolveSize(sizeParts[1] ?? "auto", rect.height, height);
        if (sizeParts.length > 1 && sizeParts[1] === "auto") {
          height = (width * naturalHeight) / naturalWidth;
        } else if (sizeParts[0] === "auto" && sizeParts.length > 1) {
          width = (height * naturalWidth) / naturalHeight;
        }
      }
      positionValue = style.backgroundPosition?.split(",")[0] ?? "0% 0%";
      repeat = style.backgroundRepeat?.split(",")[0]?.trim() ?? "repeat";
    }

    const position = positionValue.trim().split(/\s+/);
    const resolvePosition = (value: string | undefined, freeSpace: number) => {
      if (!value || value === "center") return freeSpace / 2;
      if (value === "left" || value === "top") return 0;
      if (value === "right" || value === "bottom") return freeSpace;
      if (value.endsWith("%")) return (freeSpace * parseFloat(value)) / 100;
      if (value.endsWith("px")) return parseFloat(value);
      return 0;
    };
    const offsetX = resolvePosition(position[0], rect.width - width);
    const offsetY = resolvePosition(position[1], rect.height - height);
    let imageX = (x - rect.left - offsetX) / (width / image.naturalWidth);
    let imageY = (y - rect.top - offsetY) / (height / image.naturalHeight);
    const repeatsX = repeat !== "no-repeat" && repeat !== "repeat-y";
    const repeatsY = repeat !== "no-repeat" && repeat !== "repeat-x";

    if (imageX < 0 || imageX >= image.naturalWidth) {
      if (!repeatsX) return null;
      imageX =
        ((imageX % image.naturalWidth) + image.naturalWidth) %
        image.naturalWidth;
    }
    if (imageY < 0 || imageY >= image.naturalHeight) {
      if (!repeatsY) return null;
      imageY =
        ((imageY % image.naturalHeight) + image.naturalHeight) %
        image.naturalHeight;
    }

    return { x: Math.floor(imageX), y: Math.floor(imageY) };
  }

  function findLoadedImage(url: string): HTMLImageElement | null {
    return (
      Array.from(document.images).find(
        (image) => image.currentSrc === url || image.src === url,
      ) ?? null
    );
  }

  function loadSameOriginBackgroundImage(url: string): void {
    if (
      requestedBackgroundImages.has(url) ||
      resolvedBackgroundImages.has(url) ||
      new URL(url, document.baseURI).origin !== window.location.origin
    ) {
      return;
    }

    const image = new Image();
    requestedBackgroundImages.set(url, image);
    image.onload = () => {
      requestedBackgroundImages.delete(url);
      resolvedBackgroundImages.set(url, image);
      if (["dark", "light", "high"].includes(getState().contrast)) apply();
    };
    image.onerror = () => {
      requestedBackgroundImages.delete(url);
      resolvedBackgroundImages.set(url, null);
    };
    image.src = url;
  }

  function sampleBackgroundImage(
    backgroundImage: string,
    owner?: Element,
    point?: { x: number; y: number },
  ): ColorLayer | null {
    const urlMatch = backgroundImage.match(
      /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]*))\s*\)/i,
    );
    if (urlMatch) {
      const rawUrl = (urlMatch[1] ?? urlMatch[2] ?? urlMatch[3]).trim();
      const url = new URL(rawUrl, document.baseURI).href;
      const loadedImage = findLoadedImage(url);
      const image = loadedImage ?? resolvedBackgroundImages.get(url) ?? null;
      if (!image && !resolvedBackgroundImages.has(url)) {
        loadSameOriginBackgroundImage(url);
      }
      const imagePoint =
        image && owner && point
          ? getBackgroundImagePoint(owner, point.x, point.y, image)
          : undefined;
      if (image && owner && point && !imagePoint) return null;
      const cacheKey = `${url}:${imagePoint?.x ?? "avg"}:${imagePoint?.y ?? "avg"}`;
      if (imageSamplesForApply.has(cacheKey))
        return imageSamplesForApply.get(cacheKey) ?? null;
      const color = image ? sampleImage(image, imagePoint ?? undefined) : null;
      imageSamplesForApply.set(cacheKey, color);
      return color;
    }

    return sampleGradient(backgroundImage);
  }

  function getElementBackgroundLayer(
    element: Element,
    point?: { x: number; y: number },
  ): ColorLayer | null {
    const computed = getComputedStyle(element);
    if (element.tagName === "IMG") {
      const imageElement = element as HTMLImageElement;
      const image = sampleImage(
        imageElement,
        point
          ? (getBackgroundImagePoint(element, point.x, point.y, imageElement) ??
              undefined)
          : undefined,
      );
      if (image) return image;
    }

    const image = sampleBackgroundImage(
      computed.backgroundImage,
      element,
      point,
    );
    if (image) return image;
    const color = parseColor(computed.backgroundColor);
    return color && color.alpha > 0 ? color : null;
  }

  function isImageBackground(element: Element): boolean {
    return (
      element.tagName === "IMG" ||
      /url\(/i.test(getComputedStyle(element).backgroundImage)
    );
  }

  function getBackgroundColor(element: HTMLElement): BackgroundSample {
    const backgrounds: ColorLayer[] = [];
    let hasImage = false;
    const bounds = element.getBoundingClientRect();
    const point = {
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
    };

    let opaqueHitLayer = false;
    if (bounds.width > 0 && bounds.height > 0) {
      const hitCandidates = document.elementsFromPoint(point.x, point.y);
      const elementIndex = hitCandidates.indexOf(element);
      if (elementIndex >= 0) {
        for (const candidate of hitCandidates.slice(elementIndex)) {
          if (candidate.closest(`#${CONFIG.widgetId}`)) continue;
          if (isImageBackground(candidate)) hasImage = true;
          const layer = getElementBackgroundLayer(candidate, point);
          if (layer) {
            if (layer.alpha >= 1) {
              backgrounds.push(layer);
              opaqueHitLayer = true;
              break;
            }
          }
        }
      }
    }

    if (!opaqueHitLayer) {
      for (
        let ancestor: Element | null = element;
        ancestor;
        ancestor = ancestor.parentElement
      ) {
        if (isImageBackground(ancestor)) hasImage = true;
        const layer = getElementBackgroundLayer(ancestor, point);
        if (layer) {
          backgrounds.push(layer);
          if (layer.alpha >= 1) break;
        }
      }
    }

    let background: RGBColor = [255, 255, 255];
    for (let index = backgrounds.length - 1; index >= 0; index -= 1) {
      const layer = backgrounds[index];
      background = background.map(
        (channel, channelIndex) =>
          layer.color[channelIndex] * layer.alpha + channel * (1 - layer.alpha),
      ) as RGBColor;
    }
    return { color: background, hasImage };
  }

  function processElement(element: HTMLElement): void {
    const tagName = element.tagName?.toUpperCase();
    const directText = Array.from(element.childNodes ?? []).some(
      (node) =>
        node.nodeType === 3 &&
        typeof node.nodeValue === "string" &&
        node.nodeValue.trim().length > 0,
    );
    if (
      tagName &&
      TEXT_CONTAINER_TAGS.has(tagName) === false &&
      directText === false &&
      isImageBackground(element) === false
    ) {
      return;
    }

    if (!originals.has(element)) {
      originals.set(element, {
        borderColor: element.style.getPropertyValue("border-color"),
        borderPriority: element.style.getPropertyPriority("border-color"),
        contrastColor: element.style.getPropertyValue(CONTRAST_COLOR_PROPERTY),
        contrastPriority: element.style.getPropertyPriority(
          CONTRAST_COLOR_PROPERTY,
        ),
        contrastLinkColor: element.style.getPropertyValue(
          CONTRAST_LINK_COLOR_PROPERTY,
        ),
        contrastLinkPriority: element.style.getPropertyPriority(
          CONTRAST_LINK_COLOR_PROPERTY,
        ),
        contrastOutline: element.style.getPropertyValue(
          CONTRAST_OUTLINE_PROPERTY,
        ),
        contrastOutlinePriority: element.style.getPropertyPriority(
          CONTRAST_OUTLINE_PROPERTY,
        ),
        textStroke: element.style.getPropertyValue("-webkit-text-stroke"),
        textStrokePriority: element.style.getPropertyPriority(
          "-webkit-text-stroke",
        ),
        paintOrder: element.style.getPropertyValue("paint-order"),
        paintOrderPriority: element.style.getPropertyPriority("paint-order"),
        textShadow: element.style.getPropertyValue("text-shadow"),
        textShadowPriority: element.style.getPropertyPriority("text-shadow"),
      });
    }

    const background = getBackgroundColor(element);
    const palette = getHighContrastPalette(background.color);
    element.style.setProperty(
      CONTRAST_COLOR_PROPERTY,
      palette.foreground,
      "important",
    );
    if (element.tagName === "A") {
      element.style.setProperty(
        CONTRAST_LINK_COLOR_PROPERTY,
        palette.foreground === "#000000" ? "#005fcc" : "#ffeb3b",
        "important",
      );
    }
    element.style.setProperty(
      CONTRAST_OUTLINE_PROPERTY,
      palette.outline,
      "important",
    );
    if (background.hasImage) {
      const fontSize = parseFloat(getComputedStyle(element).fontSize);
      const baseStrokeWidth = Math.max(2, Math.round(fontSize / 10));
      const strokeWidth =
        fontSize >= 20 ? Math.max(2, baseStrokeWidth * 0.8) : baseStrokeWidth;
      element.style.setProperty(
        "-webkit-text-stroke",
        `${strokeWidth}px var(--a11y-high-contrast-outline-color, #000)`,
        "important",
      );
      element.style.setProperty("paint-order", "stroke fill", "important");
      element.style.setProperty("text-shadow", "none", "important");
    } else {
      element.style.setProperty(
        "-webkit-text-stroke",
        "0 transparent",
        "important",
      );
      element.style.setProperty("text-shadow", "none", "important");
    }
    element.style.setProperty("border-color", palette.foreground, "important");
  }

  function isNearViewport(element: HTMLElement): boolean {
    const bounds = element.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return false;
    const buffer = 300;
    return (
      bounds.bottom >= -buffer &&
      bounds.top <= window.innerHeight + buffer &&
      bounds.right >= -buffer &&
      bounds.left <= window.innerWidth + buffer
    );
  }

  function refreshVisible(): void {
    const mode = getState().contrast;
    if (mode === "dark" || mode === "light") {
      adjustSurfaces(mode);
      return;
    }
    if (mode !== "high") return;
    imageSamplesForApply = new Map();
    const root = document.documentElement;
    const highContrastWasActive = root.classList.contains("a11y-contrast-high");
    if (highContrastWasActive) root.classList.remove("a11y-contrast-high");
    try {
      document
        .querySelectorAll<HTMLElement>(CONTRAST_TARGETS)
        .forEach((element) => {
          if (isNearViewport(element)) processElement(element);
        });
    } finally {
      if (highContrastWasActive) root.classList.add("a11y-contrast-high");
    }
  }

  function scheduleRefresh(): void {
    if (refreshTimer !== null) return;
    refreshTimer = window.setTimeout(() => {
      refreshTimer = null;
      refreshVisible();
    }, 150);
  }

  function startWatching(): void {
    if (
      watching ||
      typeof window === "undefined" ||
      typeof MutationObserver === "undefined" ||
      !document.body
    ) {
      return;
    }

    watching = true;
    window.addEventListener("scroll", scheduleRefresh, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", scheduleRefresh);
    window.addEventListener("load", scheduleRefresh, true);

    observer = new MutationObserver((records) => {
      const widgetRoot = document.getElementById(CONFIG.widgetId);
      const isWithinWidget = (node: Node) =>
        widgetRoot !== null && widgetRoot.contains(node);
      const hasPageMutation = records.some((record) => {
        if (isWithinWidget(record.target)) return false;
        const changedNodes = [
          ...Array.from(record.addedNodes),
          ...Array.from(record.removedNodes),
        ];
        return changedNodes.length === 0 || !changedNodes.every(isWithinWidget);
      });
      if (hasPageMutation) scheduleRefresh();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function stopWatching(): void {
    if (watching && typeof window !== "undefined") {
      window.removeEventListener("scroll", scheduleRefresh, true);
      window.removeEventListener("resize", scheduleRefresh);
      window.removeEventListener("load", scheduleRefresh, true);
    }
    watching = false;
    observer?.disconnect();
    observer = null;
    if (refreshTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(refreshTimer);
    }
    refreshTimer = null;
  }

  function apply(): void {
    const contrastMode = getState().contrast;
    if (contrastMode === "dark" || contrastMode === "light") {
      restore();
      adjustSurfaces(contrastMode);
      startWatching(); // auch nachgeladene Inhalte erfassen
      return;
    }
    if (contrastMode !== "high") {
      restore();
      return;
    }

    restoreSurfaces(); // beim Wechsel von Dunkel/Hell zu Hoher Kontrast
    startWatching();

    const root = document.documentElement;
    const highContrastWasActive = root.classList.contains("a11y-contrast-high");
    if (highContrastWasActive) root.classList.remove("a11y-contrast-high");

    originals.forEach((original, element) => {
      if (element.isConnected) restoreElement(element, original);
      else originals.delete(element);
    });

    imageSamplesForApply = new Map();
    try {
      document
        .querySelectorAll<HTMLElement>(CONTRAST_TARGETS)
        .forEach(processElement);
    } finally {
      if (highContrastWasActive) root.classList.add("a11y-contrast-high");
    }
  }

  return { apply, restore };
}
