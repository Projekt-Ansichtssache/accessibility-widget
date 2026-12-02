import type { ReadingFont } from "../types";

const FONT_STYLESHEET_ID = "a11y-reading-fonts";

const GOOGLE_FONTS: Partial<Record<ReadingFont, string>> = {
  atkinson:
    "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap",
  lexend:
    "https://fonts.googleapis.com/css2?family=Lexend:wght@400;700&display=swap",
};

const OPEN_DYSLEXIC_FACES = `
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

  const link = ensureElement("link") as HTMLLinkElement;
  if (link.href !== href) link.href = href;
}

export function clearReadingFontStylesheet(): void {
  fontElement?.remove();
  fontElement = null;
}
