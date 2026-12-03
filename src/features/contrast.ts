import { CONFIG } from "../core/config";
import type { WidgetState } from "../types";

interface OriginalBorder {
  value: string;
  priority: string;
}

interface ColorLayer {
  color: number[];
  alpha: number;
}

const CONTRAST_TARGETS = `body > :not(#${CONFIG.widgetId}), body > :not(#${CONFIG.widgetId}) *`;

/** Computes accessible borders for high-contrast mode without touching widget internals. */
export function createContrastAdjustments(getState: () => WidgetState) {
  const originals = new Map<HTMLElement, OriginalBorder>();

  function restore(): void {
    originals.forEach((original, element) => {
      if (!element.isConnected) return;
      if (original.value) {
        element.style.setProperty(
          "border-color",
          original.value,
          original.priority,
        );
      } else {
        element.style.removeProperty("border-color");
      }
    });
    originals.clear();
  }

  function apply(): void {
    if (getState().contrast !== "high") {
      restore();
      return;
    }

    document
      .querySelectorAll<HTMLElement>(CONTRAST_TARGETS)
      .forEach((element) => {
        if (!originals.has(element)) {
          originals.set(element, {
            value: element.style.getPropertyValue("border-color"),
            priority: element.style.getPropertyPriority("border-color"),
          });
        }

        const backgrounds: ColorLayer[] = [];
        for (
          let ancestor: Element | null = element;
          ancestor;
          ancestor = ancestor.parentElement
        ) {
          const values = getComputedStyle(ancestor)
            .backgroundColor.match(/[\d.]+/g)
            ?.map(Number);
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
            (channel, channelIndex) =>
              layer.color[channelIndex] * layer.alpha +
              channel * (1 - layer.alpha),
          );
        }

        const luminance =
          background[0] * 0.299 + background[1] * 0.587 + background[2] * 0.114;
        const borderColor = luminance > 127 ? "#111" : "#fff";
        if (
          element.style.getPropertyValue("border-color") !== borderColor ||
          element.style.getPropertyPriority("border-color") !== "important"
        ) {
          element.style.setProperty("border-color", borderColor, "important");
        }
      });
  }

  return { apply, restore };
}
