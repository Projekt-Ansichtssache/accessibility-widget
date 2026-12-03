import { FONT_ASSETS } from "./font-assets";
import type { ReadingFont } from "../types";

declare const __A11Y_FONT_MODE__: "self-hosted" | "embedded";

const FONT_MODE = __A11Y_FONT_MODE__;
const FONT_STYLESHEET_ID = "a11y-reading-fonts";

const scriptSrc = document.currentScript?.getAttribute("src");
const scriptUrl = scriptSrc ? new URL(scriptSrc, document.baseURI) : null;

function fontUrl(asset: keyof typeof FONT_ASSETS): string {
  const source = FONT_ASSETS[asset];
  if (FONT_MODE === "embedded") return source;
  return new URL(source, scriptUrl ?? document.baseURI).href;
}

function atkinsonFaces(): string {
  return `
    @font-face {
      font-family: "Atkinson Hyperlegible";
      src: url("${fontUrl("atkinsonRegularLatinExt")}") format("woff2");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: "Atkinson Hyperlegible";
      src: url("${fontUrl("atkinsonRegularLatin")}") format("woff2");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
    @font-face {
      font-family: "Atkinson Hyperlegible";
      src: url("${fontUrl("atkinsonBoldLatinExt")}") format("woff2");
      font-style: normal;
      font-weight: 700;
      font-display: swap;
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: "Atkinson Hyperlegible";
      src: url("${fontUrl("atkinsonBoldLatin")}") format("woff2");
      font-style: normal;
      font-weight: 700;
      font-display: swap;
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
  `;
}

function lexendFaces(): string {
  const faces = [
    {
      source: "lexendVietnamese",
      range:
        "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
    },
    {
      source: "lexendLatinExt",
      range:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
    {
      source: "lexendLatin",
      range:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ] as const;

  return faces
    .map(
      ({ source, range }) => `
        @font-face {
          font-family: "Lexend";
          src: url("${fontUrl(source)}") format("woff2");
          font-style: normal;
          font-weight: 400 700;
          font-display: swap;
          unicode-range: ${range};
        }
      `,
    )
    .join("");
}

function openDyslexicFaces(): string {
  return `
    @font-face {
      font-family: "OpenDyslexic";
      src: url("${fontUrl("openDyslexicRegular")}") format("woff2");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
    }
    @font-face {
      font-family: "OpenDyslexic";
      src: url("${fontUrl("openDyslexicBold")}") format("woff2");
      font-style: normal;
      font-weight: 700;
      font-display: swap;
    }
  `;
}

let fontElement: HTMLElement | null = null;

function ensureElement(tagName: "style" | "link"): HTMLElement {
  if (fontElement?.tagName.toLowerCase() !== tagName) {
    fontElement?.remove();
    fontElement = document.createElement(tagName);
    fontElement.id = FONT_STYLESHEET_ID;
    if (tagName === "link") {
      (fontElement as HTMLLinkElement).rel = "stylesheet";
    }
    document.head.appendChild(fontElement);
  }
  return fontElement;
}

export function updateReadingFontStylesheet(font: ReadingFont): void {
  if (font === "system") {
    clearReadingFontStylesheet();
    return;
  }

  const style = ensureElement("style");
  style.textContent =
    font === "atkinson"
      ? atkinsonFaces()
      : font === "lexend"
        ? lexendFaces()
        : openDyslexicFaces();
}

export function clearReadingFontStylesheet(): void {
  fontElement?.remove();
  fontElement = null;
}
