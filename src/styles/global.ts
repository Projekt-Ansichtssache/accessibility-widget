import type { Translator, WidgetState } from "../types";

const EXCLUDE = ":not(#a11y-widget-root)";
const INTERACTIVE_TARGETS =
  'a[href], area[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="tab"], [role="slider"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="treeitem"], [onclick], [tabindex]:not([tabindex="-1"])';
const LARGE_CONTROL_TARGETS =
  'button, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea, summary, [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="tab"], [role="slider"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="treeitem"], [onclick], [tabindex]:not([tabindex="-1"])';
const MOTOR_TARGET_SCOPE =
  ":is(body.a11y-profile-motor, body.a11y-large-targets)";

/** CSS injected into the host page; visually identical to the legacy stylesheet. */
export function buildGlobalCSS(state: WidgetState, t: Translator): string {
  const txtScale = state.textSize / 100;
  const lh = state.lineHeight / 100;
  const wordSpacing = (state.wordSpacing / 100 - 1) * 0.25;
  const fontFamilies: Record<string, string> = {
    system: "Arial, Helvetica, sans-serif",
    atkinson: '"Atkinson Hyperlegible", Arial, sans-serif',
    lexend: "Lexend, Arial, sans-serif",
    opendyslexic: '"OpenDyslexic", Arial, sans-serif',
  };
  const readingFontFamily =
    fontFamilies[state.readingFont] || fontFamilies.system;
  const pageFilters: string[] = [];
  if (state.profile === "vision") pageFilters.push("contrast(1.2)");
  if (state.grayscale) pageFilters.push("grayscale(1)");
  if (state.colorTheme === "sepia") pageFilters.push("sepia(0.35)");
  if (state.colorTheme === "dark")
    pageFilters.push("invert(0.92) hue-rotate(180deg)");
  if (state.colorTheme === "soft") pageFilters.push("saturate(0.72)");
  if (state.reducedSaturation) pageFilters.push("saturate(0.55)");
  const pageFilter = pageFilters.join(" ") || "none";

  return `
/* ── A11y Widget Global Styles ─────────────────────────────── */

/* Text sizing & spacing on html */
html.a11y-active {
  font-size: ${(Math.round(txtScale * 100) / 100) * 100}% !important;
}
${
  state.lineHeight !== 100
    ? `
html.a11y-active {
  line-height: ${lh} !important;
}
`
    : ""
}

body:is(
    .a11y-profile-vision,
    .a11y-profile-motor,
    .a11y-keyboard-navigation
  )
  ${EXCLUDE}:focus-visible {
  outline: 3px solid #005fcc !important;
  outline-offset: 3px !important;
}

body ${EXCLUDE}[data-a11y-double-click-armed] {
  outline: 3px solid #ff6600 !important;
  outline-offset: 3px !important;
}

${
  state.strongFocusRing
    ? `
body ${EXCLUDE}:focus-visible {
  outline: 4px solid #ff6600 !important;
  outline-offset: 4px !important;
}`
    : ""
}

${
  state.largeCursor
    ? `
body ${EXCLUDE},
body ${EXCLUDE} * {
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M8 3v34l9-9 7 15 7-3-7-15h14z' fill='white' stroke='black' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E") 8 3, auto !important;
}`
    : ""
}

${
  state.targetSpacing
    ? `
body ${EXCLUDE}:is(${INTERACTIVE_TARGETS}) {
  margin: 0.25em !important;
}`
    : ""
}

/* ── Profiles ──────────────────────────────────────────────── */

/* Page filters remain limited to page content. */
html.a11y-page-filter body > :not(#a11y-widget-root) {
  filter: ${pageFilter};
}

/* Dyslexia */
body.a11y-profile-dyslexie${EXCLUDE},
body.a11y-profile-dyslexie ${EXCLUDE} {
  font-family: ${readingFontFamily} !important;
  word-spacing: ${wordSpacing}em !important;
  line-height: ${lh} !important;
  text-align: left !important;
}

${
  state.largeTargets && state.profile !== "motor"
    ? `
/* Larger targets – keep the standalone setting independent of Motor. */
body.a11y-large-targets ${EXCLUDE}:is(${LARGE_CONTROL_TARGETS}):not(
    input[type="checkbox"]
  ):not(input[type="radio"]):not(input[type="hidden"]):not(a[href]):not(
    [role="link"]
  ) {
  box-sizing: border-box !important;
  min-block-size: 48px !important;
  min-inline-size: 48px !important;
  touch-action: manipulation !important;
}
body.a11y-large-targets ${EXCLUDE}:is(a[href], [role="link"]) {
  padding-block: max(0.75em, 12px) !important;
  padding-inline: max(0.5em, 8px) !important;
  touch-action: manipulation !important;
}
`
    : ""
}

/* Motor – enlarge detected page targets without changing the widget shadow DOM. */
${MOTOR_TARGET_SCOPE} :is(${INTERACTIVE_TARGETS})[data-a11y-target="block"]:not(#a11y-widget-root),
${MOTOR_TARGET_SCOPE} :is(${INTERACTIVE_TARGETS})[data-a11y-target="inline-box"]:not(#a11y-widget-root) {
  box-sizing: border-box !important;
  min-height: 48px !important;
  min-width: 48px !important;
  padding: 12px 18px !important;
  font-size: max(1.15em, 18px) !important;
  line-height: 1.3 !important;
  margin: 4px !important;
  overflow: visible !important;
  white-space: normal !important;
}
${MOTOR_TARGET_SCOPE} :is(${INTERACTIVE_TARGETS})[data-a11y-target="inline-box"]:not(#a11y-widget-root) {
  display: inline-flex !important;
  align-items: center !important;
}
${MOTOR_TARGET_SCOPE} [data-a11y-target="inline"]:not(#a11y-widget-root) {
  display: inline !important;
  padding: 0.3em 0.25em !important;
  box-decoration-break: clone !important;
  -webkit-box-decoration-break: clone !important;
  font-size: 1.15em !important;
  font-weight: 700 !important;
  text-decoration: underline !important;
  text-decoration-thickness: 2px !important;
  text-underline-offset: 3px !important;
}
${MOTOR_TARGET_SCOPE} [data-a11y-target="check"]:not(#a11y-widget-root) {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px !important;
  margin: 8px !important;
  cursor: pointer !important;
  accent-color: #005fcc !important;
}
${MOTOR_TARGET_SCOPE} :is(
    label[data-a11y-target="block"],
    label[data-a11y-target="inline"],
    label[data-a11y-target="inline-box"]
  )
  :is(input[type="checkbox"], input[type="radio"]) {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px !important;
  margin: 8px !important;
  cursor: pointer !important;
  accent-color: #005fcc !important;
}
${MOTOR_TARGET_SCOPE} [data-a11y-target][data-a11y-icon-target="true"]:not(
    #a11y-widget-root
  ) {
  min-width: 48px !important;
  min-height: 48px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
/* Cognitive */
body.a11y-profile-kognitiv${EXCLUDE},
body.a11y-profile-kognitiv${EXCLUDE} *:not(#a11y-widget-root) {
  font-family: ${readingFontFamily} !important;
  line-height: ${lh} !important;
}
body.a11y-profile-kognitiv ${EXCLUDE} img {
  max-width: 100%;
  height: auto;
}

/* Epilepsy – kill animations */
/* animation: none stops animations completely (no animationend fires).
 * transition-duration stays at 0.001s so transitionend handlers still run.
 */
body.a11y-profile-epilepsie > :not(#a11y-widget-root),
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *::before,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *::after,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) *::marker {
  animation: none !important;
  transition-duration: 0.001s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
}
body.a11y-profile-epilepsie > :not(#a11y-widget-root) video,
body.a11y-profile-epilepsie > :not(#a11y-widget-root) iframe {
  animation: none !important;
}
/* Neutralize parallax and scrolling effects under epilepsy profile */
body.a11y-profile-epilepsie ${EXCLUDE} :is([data-parallax], [class*="parallax"]) {
  background-attachment: scroll !important;
  transform: none !important;
}
/* Stop marquee/blink under epilepsy profile */
body.a11y-profile-epilepsie ${EXCLUDE} marquee,
body.a11y-profile-epilepsie ${EXCLUDE} blink {
  animation: none !important;
  scroll-behavior: auto !important;
}

@media (prefers-reduced-motion: reduce) {
  body > :not(#a11y-widget-root),
  body > :not(#a11y-widget-root) *,
  body > :not(#a11y-widget-root) *::before,
  body > :not(#a11y-widget-root) *::after,
  body > :not(#a11y-widget-root) *::marker {
    animation: none !important;
    transition-duration: 0.001s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}

/* ── Contrast modes ────────────────────────────────────────── */
html.a11y-contrast-dark {
  background-color: #000 !important;
  transition: none !important;
}
html.a11y-contrast-dark body {
  background-color: #000 !important;
  color: var(--a11y-high-contrast-color, #fff) !important;
  transition: none !important;
}
html.a11y-contrast-dark body > :not(#a11y-widget-root),
html.a11y-contrast-dark body > :not(#a11y-widget-root) * {
  color: var(--a11y-high-contrast-color, #fff) !important;
  border-color: var(--a11y-high-contrast-color, #fff) !important;
  transition: none !important;
}
html.a11y-contrast-dark body > :not(#a11y-widget-root) a {
  color: var(--a11y-high-contrast-link-color, #8ab4f8) !important;
}

html.a11y-contrast-light {
  background-color: #fff !important;
  transition: none !important;
}
html.a11y-contrast-light body {
  background-color: #fff !important;
  color: var(--a11y-high-contrast-color, #000) !important;
  transition: none !important;
}
html.a11y-contrast-light body > :not(#a11y-widget-root),
html.a11y-contrast-light body > :not(#a11y-widget-root) * {
  color: var(--a11y-high-contrast-color, #000) !important;
  border-color: var(--a11y-high-contrast-color, #000) !important;
  transition: none !important;
}
html.a11y-contrast-light body > :not(#a11y-widget-root) a {
  color: var(--a11y-high-contrast-link-color, #005fcc) !important;
}

html.a11y-contrast-high body {
  color: var(--a11y-high-contrast-color, #ff0) !important;
}
html.a11y-contrast-high body > :not(#a11y-widget-root),
html.a11y-contrast-high body > :not(#a11y-widget-root) * {
  color: var(--a11y-high-contrast-color, #ff0) !important;
  border-color: var(--a11y-high-contrast-color, #ff0) !important;
  box-shadow: none !important;
  filter: none !important;
}
html.a11y-contrast-high body ${EXCLUDE} a {
  color: var(--a11y-high-contrast-color, #0ff) !important;
  font-weight: 700 !important;
  text-decoration: underline !important;
  text-decoration-thickness: 3px !important;
  text-underline-offset: 3px !important;
}
html.a11y-contrast-high body > :not(#a11y-widget-root):focus-visible,
html.a11y-contrast-high body > :not(#a11y-widget-root) :focus-visible {
  outline: 4px solid var(--a11y-high-contrast-color, #ff0) !important;
  outline-offset: 3px !important;
}
html.a11y-contrast-high body > :not(#a11y-widget-root) ::placeholder {
  color: var(--a11y-high-contrast-color, #ff0) !important;
  opacity: 1 !important;
}
html.a11y-contrast-high body > :not(#a11y-widget-root) ::selection {
  background-color: #ff0 !important;
  color: #000 !important;
}

html.a11y-page-filter body > :not(#a11y-widget-root) {
  filter: ${pageFilter} !important;
}

/* ── Text alignment ────────────────────────────────────────── */
body.a11y-align-left ${EXCLUDE} *:not(img):not(picture):not(svg):not(video):not(canvas):not(iframe):not(object):not(embed):not(:has(img, picture, svg, video, canvas, iframe, object, embed)) {
  text-align: left !important;
}
body.a11y-align-center ${EXCLUDE} *:not(img):not(picture):not(svg):not(video):not(canvas):not(iframe):not(object):not(embed):not(:has(img, picture, svg, video, canvas, iframe, object, embed)) {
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
html.a11y-link-highlight.a11y-contrast-dark body${EXCLUDE} a,
html.a11y-link-highlight.a11y-contrast-dark body${EXCLUDE} a * {
  color: var(--a11y-high-contrast-link-color, #8ab4f8) !important;
}
html.a11y-link-highlight.a11y-contrast-light body${EXCLUDE} a,
html.a11y-link-highlight.a11y-contrast-light body${EXCLUDE} a * {
  color: var(--a11y-high-contrast-link-color, #005fcc) !important;
}
html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a,
html.a11y-link-highlight.a11y-contrast-high body${EXCLUDE} a * {
  color: var(--a11y-high-contrast-link-color, #ffeb3b) !important;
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
body.a11y-background-cream {
  background-color: #f5f0df !important;
  color: #20252b !important;
}
body.a11y-background-cream ${EXCLUDE} * {
  color: #20252b !important;
}
body.a11y-background-cream ${EXCLUDE} :is(p, li, blockquote) {
  background-color: #f5f0df !important;
}
body.a11y-background-lightblue {
  background-color: #eaf4fb !important;
  color: #1c2833 !important;
}
body.a11y-background-lightblue ${EXCLUDE} * {
  color: #1c2833 !important;
}
body.a11y-background-lightblue ${EXCLUDE} :is(p, li, blockquote) {
  background-color: #eaf4fb !important;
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
  content: "${t("showMore")}";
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
  content: "${t("showLess")}";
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
