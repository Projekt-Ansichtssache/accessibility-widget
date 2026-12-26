import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

interface ReadingLine {
  top: number;
  height: number;
  left: number;
  width: number;
  isImage: boolean;
}

const IMAGE_TARGET_SELECTOR = "img, picture, svg, canvas, video, [role='img']";

/** Highlighted reading band with optional keyboard stepping and focus mask. */
export function createReadingRuler(
  ruler: HTMLElement,
  focusMode: {
    update(top: number, height: number, left?: number, width?: number): void;
    clear(): void;
  },
  getState: () => WidgetState,
) {
  let bandHeight = 0;
  let bandLeft = 0;
  let bandWidth = 0;
  let lastTop = 0;

  function clearBand(): void {
    bandHeight = 0;
    bandLeft = 0;
    bandWidth = 0;
    ruler.classList.remove("visible");
    ruler.style.removeProperty("height");
    ruler.style.removeProperty("top");
    ruler.style.removeProperty("left");
    ruler.style.removeProperty("width");
    focusMode.clear();
  }

  function getImageBounds(
    target: Element,
    x: number,
    y: number,
  ): DOMRect | null {
    const candidates = [
      target.closest(IMAGE_TARGET_SELECTOR),
      target.querySelector(IMAGE_TARGET_SELECTOR),
      target.closest("a")?.querySelector(IMAGE_TARGET_SELECTOR) ?? null,
    ];
    for (const candidate of candidates) {
      if (!candidate) continue;
      const bounds = candidate.getBoundingClientRect();
      if (
        bounds.width > 0 &&
        bounds.height > 0 &&
        x >= bounds.left &&
        x <= bounds.right &&
        y >= bounds.top &&
        y <= bounds.bottom
      ) {
        return bounds;
      }
    }

    let ancestor: Element | null = target;
    while (ancestor && ancestor !== document.body) {
      if (ancestor.closest(`#${CONFIG.widgetId}`)) return null;
      const backgroundImage = getComputedStyle(ancestor).backgroundImage;
      if (/url\(|image-set\(/i.test(backgroundImage)) {
        const bounds = ancestor.getBoundingClientRect();
        if (
          bounds.width > 0 &&
          bounds.height > 0 &&
          x >= bounds.left &&
          x <= bounds.right &&
          y >= bounds.top &&
          y <= bounds.bottom
        ) {
          return bounds;
        }
      }
      ancestor = ancestor.parentElement;
    }
    return null;
  }

  function getReadingLineRect(x: number, y: number): ReadingLine | null {
    const target = document.elementFromPoint(x, y);
    if (!target || target.closest(`#${CONFIG.widgetId}`)) return null;

    const imageBounds = getImageBounds(target, x, y);
    if (imageBounds) {
      return {
        top: imageBounds.top,
        height: imageBounds.height,
        left: imageBounds.left,
        width: imageBounds.width,
        isImage: true,
      };
    }

    let caretRect: DOMRect | null = null;
    let textElement: Element | null = null;

    if (document.caretRangeFromPoint) {
      const range = document.caretRangeFromPoint(x, y);
      if (range) {
        caretRect = range.getBoundingClientRect();
        textElement =
          range.startContainer.nodeType === Node.ELEMENT_NODE
            ? (range.startContainer as Element)
            : range.startContainer.parentElement;
      }
    } else if (document.caretPositionFromPoint) {
      const position = document.caretPositionFromPoint(x, y);
      if (position) {
        const range = document.createRange();
        range.setStart(position.offsetNode, position.offset);
        range.collapse(true);
        caretRect = range.getBoundingClientRect();
        textElement =
          position.offsetNode.nodeType === Node.ELEMENT_NODE
            ? (position.offsetNode as Element)
            : position.offsetNode.parentElement;
      }
    }

    if (caretRect && caretRect.height && textElement) {
      const style = getComputedStyle(textElement);
      const lineHeight =
        parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
      return {
        top: caretRect.top + caretRect.height / 2 - lineHeight / 2,
        height: lineHeight,
        left: 0,
        width: window.innerWidth,
        isImage: false,
      };
    }

    const bounds = target.getBoundingClientRect();
    const style = getComputedStyle(target);
    const lineHeight =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
    const lineIndex = Math.max(0, Math.floor((y - bounds.top) / lineHeight));
    return {
      top: bounds.top + lineIndex * lineHeight,
      height: lineHeight,
      left: 0,
      width: window.innerWidth,
      isImage: false,
    };
  }

  function position(x: number, y: number): void {
    const state = getState();
    if (!state.readingRuler && !state.focusMode) {
      clearBand();
      return;
    }

    const line = getReadingLineRect(x, y);
    if (!line) return;

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const visibleTop = line.isImage ? Math.max(0, line.top) : line.top;
    const visibleBottom = line.isImage
      ? Math.min(viewportHeight, line.top + line.height)
      : line.top + line.height;
    const visibleHeight = visibleBottom - visibleTop;
    const bandHeightValue = line.isImage
      ? visibleHeight
      : (line.height * state.rulerHeight) / 100;
    const visibleLeft = line.isImage ? Math.max(0, line.left) : 0;
    const visibleRight = line.isImage
      ? Math.min(viewportWidth, line.left + line.width)
      : viewportWidth;
    const visibleWidth = visibleRight - visibleLeft;
    if (
      !viewportHeight ||
      !viewportWidth ||
      !Number.isFinite(bandHeightValue) ||
      bandHeightValue <= 0 ||
      visibleHeight <= 0 ||
      visibleWidth <= 0
    ) {
      clearBand();
      return;
    }

    const minimumBand = state.focusMode ? 16 : 1;
    bandHeight = Math.min(
      Math.max(bandHeightValue, minimumBand),
      viewportHeight,
    );
    bandLeft = visibleLeft;
    bandWidth = visibleWidth;
    const centerY =
      line.isImage || state.rulerMovement === "snap"
        ? visibleTop + visibleHeight / 2
        : y;
    const top = centerY - bandHeight / 2;
    const boundedTop = Math.max(0, Math.min(viewportHeight - bandHeight, top));
    lastTop = boundedTop;

    ruler.style.height = `${bandHeight}px`;
    ruler.style.top = `${boundedTop}px`;
    ruler.style.left = `${bandLeft}px`;
    ruler.style.width = `${bandWidth}px`;
    ruler.classList.toggle(
      "visible",
      !!state.readingRuler || !!state.focusMode,
    );
    if (state.focusMode)
      focusMode.update(boundedTop, bandHeight, bandLeft, bandWidth);
    else focusMode.clear();
  }

  function step(event: KeyboardEvent): void {
    const state = getState();
    if ((!state.readingRuler && !state.focusMode) || !bandHeight) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (
      event.target instanceof Element &&
      event.target.closest(
        `#${CONFIG.widgetId}, input, textarea, select, [contenteditable="true"]`,
      )
    ) {
      return;
    }

    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextTop = Math.max(
      0,
      Math.min(
        window.innerHeight - bandHeight,
        lastTop + direction * bandHeight,
      ),
    );
    lastTop = nextTop;
    ruler.style.top = `${nextTop}px`;
    ruler.classList.toggle(
      "visible",
      !!state.readingRuler || !!state.focusMode,
    );
    if (state.focusMode)
      focusMode.update(nextTop, bandHeight, bandLeft, bandWidth);
    else focusMode.clear();
  }

  function update(): void {
    const state = getState();
    const rulerActive = !!state.readingRuler || !!state.focusMode;
    const hasBand =
      rulerActive && Number.isFinite(bandHeight) && bandHeight > 0;
    ruler.classList.toggle("visible", hasBand);
    if (!hasBand) {
      clearBand();
      return;
    }
    if (state.focusMode)
      focusMode.update(lastTop, bandHeight, bandLeft, bandWidth);
    else focusMode.clear();
  }

  return { position, step, update, clearBand };
}
