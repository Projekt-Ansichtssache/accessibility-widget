import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));

async function bundleModule(entryPoint) {
  const bundled = await build({
    entryPoints: [path.join(root, ...entryPoint.split("/"))],
    bundle: true,
    format: "esm",
    platform: "neutral",
    write: false,
    logLevel: "silent",
  });
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
  return import(moduleUrl);
}

const [
  { buildPanelMarkup, syncProfileButtons, syncViewMode },
  { CONFIG, DEFAULTS },
  { widgetCSS },
  { syncWidgetPosition },
] = await Promise.all([
  bundleModule("src/ui/panel.ts"),
  bundleModule("src/core/config.ts"),
  bundleModule("src/styles/widget.ts"),
  bundleModule("src/ui/widget.ts"),
]);
const english = JSON.parse(
  readFileSync(path.join(root, "src", "i18n", "en-US.json"), "utf8"),
);
const widgetSource = readFileSync(
  path.join(root, "src", "ui", "widget.ts"),
  "utf8",
);
const tabsSource = readFileSync(path.join(root, "src", "ui", "tabs.ts"), "utf8");

function visibleText(markup) {
  return markup
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

test("profile tab is removed while profile settings remain in reading aids", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");
  assert.ok(
    markup.indexOf('id="tab-reading"') <
      markup.indexOf('data-profile-settings="kognitiv"'),
  );
  assert.doesNotMatch(markup, /id="btn-profiles"|id="tab-profiles"/);
  assert.match(markup, /id="simple-profile-options"/);
  assert.match(markup, /data-profile="kognitiv"/);
});

test("panel tabs use roving tabindex and expose one selected tab", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");
  const tabs = [...markup.matchAll(/<button class="[^"]*\btab\b[^"]*"[^>]*>/g)].map(
    ([tag]) => tag,
  );

  assert.ok(tabs.length >= 2);
  assert.equal(tabs.filter((tag) => /aria-selected="true"/.test(tag)).length, 1);
  assert.equal(tabs.filter((tag) => /tabindex="0"/.test(tag)).length, 1);
  assert.ok(tabs.every((tag) => /role="tab"/.test(tag)));
  assert.match(tabsSource, /event\.key === "ArrowRight"/);
  assert.match(tabsSource, /event\.key === "ArrowLeft"/);
});

test("closing the panel restores trigger focus and Shift+Tab cannot escape from dialog start", () => {
  assert.match(widgetSource, /function closePanel\(\): void[\s\S]*?trigger\.focus\(\)/);
  assert.match(widgetSource, /event\.key === "Escape" && panelOpen[\s\S]*?closePanel\(\)/);
  assert.match(widgetSource, /event\.shiftKey[\s\S]*shadow\.activeElement === panel/);
});

test("panel controls retain visible focus indicators, including search input", () => {
  const css = widgetCSS();
  assert.match(css, /\.settings-search:focus-within\s*\{[^}]*outline:\s*3px/s);
  assert.match(css, /\.settings-search input\s*\{[^}]*outline:\s*none/s);
  assert.match(css, /\.tab:focus-visible\s*\{[^}]*outline:\s*3px solid #ff6600/s);
  assert.match(css, /\.toggle:focus-visible\s*\{[^}]*outline:\s*3px solid #ff6600/s);
  assert.match(css, /\.reset-all-btn:focus-visible/);
  assert.match(css, /\.icon-btn:focus-visible/);
  assert.match(css, /:host\(\[data-strong-focus-ring\]\) :focus-visible\s*\{\s*outline: 4px solid #ff6600 !important/s);
});

test("profile buttons expose their initial pressed state", () => {
  const markup = buildPanelMarkup(
    { ...DEFAULTS, profile: "kognitiv" },
    (key) => key,
    "en-US",
  );

  assert.match(markup, /data-profile="kognitiv" aria-pressed="true"/);
  assert.match(
    markup,
    /data-profile="kognitiv" aria-pressed="true" data-i18n-label="cognitive" aria-label="cognitive"/,
  );
  assert.match(markup, /data-profile="vision" aria-pressed="false"/);
  assert.match(markup, /data-profile="epilepsie"[^>]*reduceMotionProfile/);
  assert.doesNotMatch(markup, /aria-label="epilepsy"/);
  assert.doesNotMatch(markup, /<details[^>]*\bopen\b/);
});

test("motor profile exposes cursor, focus ring, and target spacing settings", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");
  const motorSettings = markup.slice(
    markup.indexOf('data-profile-settings="motor"'),
    markup.indexOf(
      "</details>",
      markup.indexOf('data-profile-settings="motor"'),
    ),
  );

  assert.match(motorSettings, /data-toggle="largeCursor"/);
  assert.match(motorSettings, /data-toggle="strongFocusRing"/);
  assert.match(motorSettings, /data-toggle="targetSpacing"/);
  assert.match(motorSettings, /data-toggle="doubleClickProtection"/);
  assert.match(motorSettings, /data-toggle="dwellClick"/);
  assert.match(motorSettings, /id="dwell-time"[^>]*data-setting="dwellTime"/);
});

test("accessible names contain visible labels", () => {
  const markup = buildPanelMarkup(
    DEFAULTS,
    (key) => english[key] ?? key,
    "en-US",
  );
  const toggleRows = markup.matchAll(
    /<div class="toggle-row[^"]*">([\s\S]*?)<\/div>/g,
  );

  for (const [, row] of toggleRows) {
    const label = row.match(
      /<span class="toggle-label"><span data-i18n="[^"]+">([^<]+)<\/span>/,
    )?.[1];
    const name = row.match(
      /<button class="toggle"[^>]*aria-label="([^"]+)"/,
    )?.[1];
    assert.ok(label && name, "toggle should have visible and accessible names");
    assert.ok(
      name.toLocaleLowerCase().includes(label.toLocaleLowerCase()),
      `"${name}" does not contain visible label "${label}"`,
    );
  }

  for (const [, ariaLabel, content] of markup.matchAll(
    /<button\b[^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g,
  )) {
    const label = visibleText(content);
    if (!ariaLabel || !label) continue;
    assert.ok(
      ariaLabel.toLocaleLowerCase().includes(label.toLocaleLowerCase()),
      `"${ariaLabel}" does not contain visible label "${label}"`,
    );
  }
});

test("profile synchronization updates visual and accessible states", () => {
  const buttons = ["vision", "kognitiv"].map((profile) => {
    const button = {
      dataset: { profile },
      pressed: null,
      active: false,
      setAttribute(name, value) {
        if (name === "aria-pressed") button.pressed = value;
      },
    };
    button.classList = {
      toggle(name, value) {
        if (name === "active") button.active = value;
      },
    };
    return button;
  });

  syncProfileButtons({ querySelectorAll: () => buttons }, "kognitiv");

  assert.equal(buttons[0].active, false);
  assert.equal(buttons[0].pressed, "false");
  assert.equal(buttons[1].active, true);
  assert.equal(buttons[1].pressed, "true");
});

test("simple view markup contains the requested core controls", () => {
  const markup = buildPanelMarkup(
    { ...DEFAULTS, simpleView: true, profile: "kognitiv" },
    (key) => key,
    "en-US",
  );

  assert.match(markup, /id="a11y-panel"[^>]*data-simple-view="true"/);
  assert.match(markup, /data-view-mode="simple" aria-pressed="true"/);
  assert.match(markup, /data-view-mode="all" aria-pressed="false"/);
  assert.match(markup, /id="simple-profile-options"/);
  assert.match(markup, /id="simple-text-size"[^>]*data-setting="textSize"/);
  assert.match(markup, /id="simple-line-height"[^>]*data-setting="lineHeight"/);
  assert.match(markup, /data-toggle="reduceDistractions"/);
  assert.match(markup, /data-toggle="largeTargets"/);
  assert.match(markup, /data-toggle="keyboardNavigation"/);
  assert.match(markup, /aria-describedby="keyboardNavigation-description"/);
  assert.match(markup, /data-speech="play"/);
  assert.match(markup, /id="speech-voice"[^>]*data-setting="speechVoice"/);
  assert.equal((markup.match(/id="speech-status"/g) ?? []).length, 1);
  assert.ok(
    markup.indexOf('id="simple-view-options"') <
      markup.indexOf('id="reset-all"'),
    "reset everything should follow the simple-view controls",
  );
});

test("simple view displays reset everything", () => {
  assert.doesNotMatch(
    widgetCSS(),
    /#a11y-panel\[data-simple-view="true"\]:not\(\.searching\)\s+#reset-all/,
  );
});

test("range rows keep decrement and increment controls beside the slider", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");

  assert.match(
    markup,
    /<div class="range-controls">[\s\S]*<input[^>]*class="range-control"[^>]*>[\s\S]*<button type="button"[^>]*data-action="textSize-down"[^>]*aria-label="decreaseValue"[\s\S]*<button type="button"[^>]*data-action="textSize-up"[^>]*aria-label="increaseValue"/,
  );
  assert.doesNotMatch(markup, /<label class="range-row"/);
  assert.equal(
    (markup.match(/class="range-stepper-btn"/g) ?? []).length,
    (markup.match(/class="range-control"/g) ?? []).length * 2,
  );
});

test("widget controls and range targets meet 44px sizing", () => {
  const css = widgetCSS();

  assert.match(css, /\.settings-search\s*\{[^}]*height:\s*44px/s);
  assert.match(css, /\.range-control\s*\{[^}]*min-height:\s*44px/s);
  assert.match(
    css,
    /\.range-stepper-btn\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s,
  );
  assert.match(css, /\.stepper-btn\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s);
  assert.match(css, /\.view-mode-btn\s*\{[^}]*min-height:\s*44px/s);
});

test("helper text and reading section labels stay readable", () => {
  const css = widgetCSS();

  assert.match(css, /\.toggle-description\s*\{[^}]*font-size:\s*15px/s);
  assert.match(css, /\.speech-hint\s*\{[^}]*font-size:\s*15px/s);
  assert.match(
    css,
    /\.reading-aids-grid > \.section-label\s*\{[^}]*font-size:\s*14px/s,
  );
  assert.match(
    css,
    /\.link-highlight-setting \.toggle-label,\s*\.link-highlight-description\s*\{[^}]*font-size:\s*16px/s,
  );
  assert.match(
    css,
    /\.panel :is\([\s\S]*\.toggle-description[\s\S]*\)\s*\{\s*color:\s*var\(--panel-neutral-text\);/,
  );
  assert.match(
    css,
    /:host\s*\{\s*all:\s*initial;\s*--panel-neutral-text:\s*#000;/,
  );
  assert.match(
    css,
    /:host\(\[data-dark-theme\]\)\s*\{\s*--panel-neutral-text:\s*#fff;/,
  );
});

test("motor settings also affect controls inside the widget shadow root", () => {
  const css = widgetCSS();

  assert.match(css, /:host\(\[data-large-cursor\]\) \*/);
  assert.match(
    css,
    /:host\(\[data-strong-focus-ring\]\) :focus-visible\s*\{\s*outline: 4px solid #ff6600 !important;/,
  );
  assert.match(
    css,
    /:host\(\[data-target-spacing\]\) :is\(button, input, select, textarea, \[role="button"\]\)/,
  );
});

test("larger controls mode applies 48px targets to widget controls", () => {
  const css = widgetCSS();
  assert.ok(
    css.includes(
      ':host([data-large-targets]) :is(button, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea, [role="button"], [onclick]):not(a[href]):not([role="link"])',
    ),
  );
  assert.match(
    css,
    /box-sizing: border-box !important;\s*min-block-size: 48px !important;\s*min-inline-size: 48px !important;\s*touch-action: manipulation !important;/,
  );
  assert.match(
    css,
    /:host\(\[data-large-targets\]\) :is\(a\[href\], \[role="link"\]\)\s*\{\s*padding-block: max\(0\.75em, 12px\) !important;/,
  );
});

test("outside click and widget position controls are present", () => {
  const markup = buildPanelMarkup(
    { ...DEFAULTS, closeOnOutsideClick: false, widgetPosition: "top-right" },
    (key) => key,
    "en-US",
  );

  assert.match(
    markup,
    /id="widget-position"[^>]*data-setting="widgetPosition"/,
  );
  assert.match(markup, /<option value="top-right"[^>]* selected/);
  assert.match(
    markup,
    /<button class="toggle" role="switch" aria-checked="false" data-toggle="closeOnOutsideClick"/,
  );
});

test("widget position keeps a full-viewport host and positions wrapper and panel", () => {
  const elements = ["host", "wrapper", "panel"].map(() => ({
    style: {},
  }));
  syncWidgetPosition(...elements, "top-right");

  assert.equal(elements[0].style.top, "0");
  assert.equal(elements[0].style.right, "0");
  assert.equal(elements[0].style.bottom, "0");
  assert.equal(elements[0].style.left, "0");
  assert.equal(elements[1].style.top, "20px");
  assert.equal(elements[1].style.right, "20px");
  assert.equal(elements[1].style.left, "");
  assert.equal(elements[2].style.top, "70px");
  assert.equal(elements[2].style.right, "0");
  assert.equal(elements[2].style.bottom, "");
});

test("widget panel opens toward the viewport center from every corner", () => {
  const positions = [
    { value: "top-left", top: "70px", bottom: "", left: "0", right: "" },
    { value: "top-right", top: "70px", bottom: "", left: "", right: "0" },
    { value: "bottom-left", top: "", bottom: "70px", left: "0", right: "" },
    { value: "bottom-right", top: "", bottom: "70px", left: "", right: "0" },
  ];

  for (const expected of positions) {
    const elements = ["host", "wrapper", "panel"].map(() => ({
      style: {},
    }));
    syncWidgetPosition(...elements, expected.value);

    for (const property of ["top", "bottom", "left", "right"]) {
      assert.equal(elements[2].style[property], expected[property]);
    }
  }
});

test("widget panel opens toward the center from every dragged quadrant", () => {
  const originalWindow = globalThis.window;
  globalThis.window = { innerWidth: 1000, innerHeight: 800 };
  const positions = [
    { x: 0.1, y: 0.1, top: "70px", bottom: "", left: "0", right: "" },
    { x: 0.9, y: 0.1, top: "70px", bottom: "", left: "", right: "0" },
    { x: 0.1, y: 0.9, top: "", bottom: "70px", left: "0", right: "" },
    { x: 0.9, y: 0.9, top: "", bottom: "70px", left: "", right: "0" },
  ];

  try {
    for (const expected of positions) {
      const elements = ["host", "wrapper", "panel"].map(() => ({
        style: {},
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          width: 56,
          height: 56,
        }),
      }));
      syncWidgetPosition(...elements, "bottom-left", expected.x, expected.y);

      for (const property of ["top", "bottom", "left", "right"]) {
        assert.equal(elements[2].style[property], expected[property]);
      }
    }
  } finally {
    if (originalWindow) globalThis.window = originalWindow;
    else delete globalThis.window;
  }
});

test("widget wrapper does not retain bottom-left CSS offsets", () => {
  const wrapperStyles = widgetCSS().match(/\.wrapper\s*\{([^}]*)\}/)?.[1];
  assert.ok(wrapperStyles);
  assert.match(wrapperStyles, /position:\s*absolute;/);
  assert.match(wrapperStyles, /pointer-events:\s*none;/);
  assert.doesNotMatch(wrapperStyles, /\b(?:top|right|bottom|left)\s*:/);
});

test("placement defaults preserve the original corner spacing and expose layering", () => {
  assert.equal(CONFIG.widgetPosition, "bottom-left");
  assert.equal(CONFIG.offsetX, 20);
  assert.equal(CONFIG.offsetY, 20);
  assert.equal(CONFIG.zIndex, 999999);

  const elements = ["host", "wrapper", "panel"].map(() => ({ style: {} }));
  syncWidgetPosition(...elements, "top-right", null, null, 36, 44);
  assert.equal(elements[1].style.top, "44px");
  assert.equal(elements[1].style.right, "36px");
});

test("only the trigger and open panel receive pointer events; reading overlays pass through", () => {
  const css = widgetCSS();
  assert.match(css, /\.wrapper\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.trigger-btn,\s*\.panel\s*\{\s*pointer-events:\s*auto;/);
  assert.match(css, /\.reading-ruler\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.reading-magnifier\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.focus-mask-overlay\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /@media \(max-width: 768px\)[\s\S]*?env\(safe-area-inset-bottom/);
});

test("custom widget positions stay inside the viewport and align the panel", () => {
  const originalWindow = globalThis.window;
  globalThis.window = { innerWidth: 1024, innerHeight: 768 };
  const elements = ["host", "wrapper", "panel"].map(() => ({
    style: {},
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 56, height: 56 };
    },
  }));

  try {
    syncWidgetPosition(...elements, "bottom-left", 1, 1);
    assert.deepEqual(
      {
        top: elements[0].style.top,
        right: elements[0].style.right,
        bottom: elements[0].style.bottom,
        left: elements[0].style.left,
      },
      { top: "0", right: "0", bottom: "0", left: "0" },
    );
    assert.equal(elements[1].style.left, "968px");
    assert.equal(elements[1].style.top, "712px");
    assert.equal(elements[1].style.right, "");
    assert.equal(elements[2].style.bottom, "70px");
    assert.equal(elements[2].style.right, "0");
  } finally {
    if (originalWindow) globalThis.window = originalWindow;
    else delete globalThis.window;
  }
});

test("view mode synchronization updates the panel and selected option", () => {
  const panel = { dataset: {} };
  const buttons = ["simple", "all"].map((viewMode) => {
    const button = {
      dataset: { viewMode },
      pressed: null,
      active: false,
      setAttribute(name, value) {
        if (name === "aria-pressed") button.pressed = value;
      },
    };
    button.classList = {
      toggle(name, value) {
        if (name === "active") button.active = value;
      },
    };
    return button;
  });

  syncViewMode(
    {
      querySelector: () => panel,
      querySelectorAll: () => buttons,
    },
    true,
  );

  assert.equal(panel.dataset.simpleView, "true");
  assert.equal(buttons[0].active, true);
  assert.equal(buttons[0].pressed, "true");
  assert.equal(buttons[1].active, false);
  assert.equal(buttons[1].pressed, "false");
});

test("search and profile notices use polite status regions", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");

  assert.match(
    markup,
    /id="settings-search-empty"[^>]*role="status"[^>]*aria-live="polite"/,
  );
  assert.match(
    markup,
    /id="profile-status"[^>]*role="status"[^>]*aria-live="polite"/,
  );
});
