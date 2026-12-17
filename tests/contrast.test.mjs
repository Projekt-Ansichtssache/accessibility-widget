import assert from "node:assert/strict";
import { build } from "esbuild";
import test from "node:test";

const bundled = await build({
  entryPoints: ["src/styles/global.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { buildGlobalCSS } = await import(moduleUrl);

const contrastFeatureBundle = await build({
  entryPoints: ["src/features/contrast.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const contrastFeatureUrl = `data:text/javascript;base64,${Buffer.from(contrastFeatureBundle.outputFiles[0].contents).toString("base64")}`;
const { createContrastAdjustments, getHighContrastPalette } = await import(
  contrastFeatureUrl
);

const baseState = {
  contrast: "normal",
  textSize: 100,
  lineHeight: 100,
  letterSpacing: 100,
  wordSpacing: 100,
  readingFont: "system",
  profile: null,
  grayscale: false,
  colorTheme: "normal",
  reducedSaturation: false,
};

test("dark and light contrast preserve page backgrounds and adapt text colors", () => {
  const dark = buildGlobalCSS({ ...baseState, contrast: "dark" }, (key) => key);
  assert.match(
    dark,
    /html\.a11y-contrast-dark \{\s*background-color: #000 !important;/,
  );
  assert.match(
    dark,
    /html\.a11y-contrast-dark body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(dark, /background-color: #000 !important;/);
  assert.match(
    dark,
    /color: var\(--a11y-high-contrast-color, #fff\) !important;/,
  );
  assert.match(
    dark,
    /border-color: var\(--a11y-high-contrast-color, #fff\) !important;/,
  );
  assert.doesNotMatch(dark, /background-image: none !important;/);
  assert.doesNotMatch(
    dark,
    /background-color: #000 !important;[\s\S]*?background-image: none/,
  );
  assert.match(dark, /transition: none !important;/);

  const light = buildGlobalCSS(
    { ...baseState, contrast: "light" },
    (key) => key,
  );
  assert.match(
    light,
    /html\.a11y-contrast-light \{\s*background-color: #fff !important;/,
  );
  assert.match(
    light,
    /html\.a11y-contrast-light body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(light, /background-color: #fff !important;/);
  assert.match(
    light,
    /color: var\(--a11y-high-contrast-color, #000\) !important;/,
  );
  assert.match(
    light,
    /border-color: var\(--a11y-high-contrast-color, #000\) !important;/,
  );
  assert.doesNotMatch(light, /background-image: none !important;/);
  assert.doesNotMatch(
    light,
    /background-color: #fff !important;[\s\S]*?background-image: none/,
  );
  assert.match(light, /transition: none !important;/);
});

test("double-click armed links have a visible selection indicator", () => {
  const css = buildGlobalCSS(baseState, (key) => key);
  assert.match(
    css,
    /body :not\(#a11y-widget-root\)\[data-a11y-double-click-armed\]\s*\{\s*outline: 3px solid #ff6600 !important;\s*outline-offset: 3px !important;/,
  );
});

test("high contrast uses black and yellow with prominent links and focus", () => {
  const css = buildGlobalCSS({ ...baseState, contrast: "high" }, (key) => key);
  const highContrastRules = css.slice(
    css.indexOf("html.a11y-contrast-high body {"),
    css.indexOf("/* ── Text alignment"),
  );
  assert.match(
    css,
    /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \*/,
  );
  assert.match(css, /color: #ff0 !important;/);
  assert.match(
    highContrastRules,
    /html\.a11y-contrast-high body > :not\(#a11y-widget-root\) \* \{\s*color: var\(--a11y-high-contrast-color, #ff0\) !important;/,
  );
  assert.doesNotMatch(
    highContrastRules.replace(/::selection\s*\{[^}]*\}/, ""),
    /background-color:/,
  );
  assert.doesNotMatch(highContrastRules, /background-image:/);
  assert.match(
    css,
    /html\.a11y-contrast-high body :not\(#a11y-widget-root\) a/,
  );
  assert.match(
    highContrastRules,
    /color: var\(--a11y-high-contrast-color, #ff0\) !important;/,
  );
  assert.match(
    highContrastRules,
    /color: var\(--a11y-high-contrast-color, #0ff\) !important;/,
  );
  assert.match(
    css,
    /color: var\(--a11y-high-contrast-link-color, #ffeb3b\) !important;/,
  );
  assert.doesNotMatch(highContrastRules, /-webkit-text-stroke:/);
  assert.doesNotMatch(highContrastRules, /text-shadow:/);
  assert.match(
    highContrastRules,
    /outline: 4px solid var\(--a11y-high-contrast-color, #ff0\) !important;/,
  );
  assert.doesNotMatch(css, /@media \(prefers-color-scheme: light\)/);
});

test("high contrast preserves enlarged text and the selected line height", () => {
  const css = buildGlobalCSS(
    {
      ...baseState,
      contrast: "high",
      textSize: 150,
      lineHeight: 150,
      letterSpacing: 110,
      wordSpacing: 120,
    },
    (key) => key,
  );
  const highContrastRules = css.slice(
    css.indexOf("html.a11y-contrast-high body {"),
    css.indexOf("html.a11y-page-filter body >"),
  );

  assert.match(css, /html\.a11y-active\s*\{\s*font-size: 150% !important;/);
  assert.match(css, /html\.a11y-active\s*\{\s*line-height: 1\.5 !important;/);
  assert.match(css, /body\.a11y-word-spacing[\s\S]*word-spacing:/);
  assert.doesNotMatch(
    highContrastRules,
    /font-size|line-height|letter-spacing|word-spacing|transform:\s*scale/,
  );

  const defaultLineHeight = buildGlobalCSS(
    { ...baseState, contrast: "high", textSize: 150 },
    (key) => key,
  );
  assert.match(
    defaultLineHeight,
    /html\.a11y-active\s*\{\s*font-size: 150% !important;/,
  );
  assert.doesNotMatch(
    defaultLineHeight,
    /html\.a11y-active\s*\{\s*line-height:/,
  );
});

test("highlighted links adapt their color to dark and light contrast modes", () => {
  const css = buildGlobalCSS(
    { ...baseState, contrast: "normal", linkHighlight: true },
    (key) => key,
  );
  assert.match(
    css,
    /html\.a11y-link-highlight\.a11y-contrast-dark body:not\(#a11y-widget-root\) a,[\s\S]*?color: var\(--a11y-high-contrast-link-color, #8ab4f8\) !important;/,
  );
  assert.match(
    css,
    /html\.a11y-link-highlight\.a11y-contrast-light body:not\(#a11y-widget-root\) a,[\s\S]*?color: var\(--a11y-high-contrast-link-color, #005fcc\) !important;/,
  );
});

test("high-contrast highlighted links adapt to their background", () => {
  const originalDocument = globalThis.document;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-high"]);
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
  };
  const styles = new Map([
    ["--a11y-high-contrast-link-color", { value: "#123456", priority: "" }],
  ]);
  const link = {
    isConnected: true,
    parentElement: null,
    tagName: "A",
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
    style: {
      getPropertyValue: (property) => styles.get(property)?.value ?? "",
      getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        styles.set(property, { value, priority }),
      removeProperty: (property) => styles.delete(property),
    },
  };
  globalThis.document = {
    documentElement: root,
    elementsFromPoint: () => [],
    querySelectorAll: () => [link],
  };
  let backgroundColor = "rgb(255, 255, 255)";
  globalThis.getComputedStyle = () => {
    assert.equal(classes.has("a11y-contrast-high"), false);
    return { backgroundColor, backgroundImage: "none", fontSize: "16px" };
  };

  try {
    let state = { contrast: "high", linkHighlight: true };
    const adjustments = createContrastAdjustments(() => state);
    adjustments.apply();
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#000000");
    assert.equal(
      styles.get("--a11y-high-contrast-link-color").value,
      "#005fcc",
    );

    backgroundColor = "rgb(0, 0, 0)";
    adjustments.apply();
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#ffffff");
    assert.equal(
      styles.get("--a11y-high-contrast-link-color").value,
      "#ffeb3b",
    );

    state = { contrast: "normal", linkHighlight: true };
    classes.delete("a11y-contrast-high");
    adjustments.apply();
    assert.equal(
      styles.get("--a11y-high-contrast-link-color").value,
      "#123456",
    );
  } finally {
    globalThis.document = originalDocument;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("high-contrast text always chooses black or white for at least 4.5:1 contrast", () => {
  const backgrounds = [
    [255, 0, 0],
    [128, 128, 128],
    [0, 0, 255],
    [255, 255, 255],
    [0, 0, 0],
    ...Array.from({ length: 256 }, (_, value) => [value, value, value]),
  ];

  backgrounds.forEach((background) => {
    const palette = getHighContrastPalette(background);
    const foregroundRgb =
      palette.foreground === "#000000" ? [0, 0, 0] : [255, 255, 255];
    const luminance = (color) =>
      color
        .map((channel) => {
          const value = channel / 255;
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        })
        .reduce(
          (sum, channel, index) =>
            sum + channel * [0.2126, 0.7152, 0.0722][index],
          0,
        );
    const values = [luminance(background), luminance(foregroundRgb)].sort(
      (a, b) => b - a,
    );

    assert.ok(["#000000", "#ffffff"].includes(palette.foreground));
    assert.equal(
      palette.outline,
      palette.foreground === "#000000" ? "#ffffff" : "#000000",
    );
    assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5);
  });
});

test("elements-from-point ignores an overlapping dark hero sibling", () => {
  const originalDocument = globalThis.document;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-high"]);
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
  };
  const styles = new Map();
  const card = {
    parentElement: null,
    tagName: "DIV",
  };
  const text = {
    isConnected: true,
    parentElement: card,
    tagName: "P",
    closest: () => null,
    childNodes: [{ nodeType: 3, nodeValue: "Card text" }],
    getBoundingClientRect: () => ({
      left: 10,
      top: 10,
      right: 110,
      bottom: 30,
      width: 100,
      height: 20,
    }),
    style: {
      getPropertyValue: (property) => styles.get(property)?.value ?? "",
      getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        styles.set(property, { value, priority }),
      removeProperty: (property) => styles.delete(property),
    },
  };
  card.contains = (node) => node === text;

  globalThis.document = {
    documentElement: root,
    elementsFromPoint: () => [text],
    querySelectorAll: () => [text],
  };
  globalThis.getComputedStyle = (candidate) => {
    if (candidate === card) {
      return {
        backgroundColor: "rgb(255, 255, 255)",
        backgroundImage: "none",
        fontSize: "16px",
      };
    }
    return {
      backgroundColor: "rgba(0, 0, 0, 0)",
      backgroundImage: "none",
      fontSize: "16px",
    };
  };

  try {
    createContrastAdjustments(() => ({ contrast: "high" })).apply();
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#000000");
  } finally {
    globalThis.document = originalDocument;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("repeated contrast toggles preserve a readable foreground", () => {
  const originalDocument = globalThis.document;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-normal"]);
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
    style: {
      getPropertyValue: () => "",
      getPropertyPriority: () => "",
      setProperty() {},
      removeProperty() {},
    },
  };
  const styles = new Map();
  const element = {
    isConnected: true,
    parentElement: null,
    tagName: "P",
    childNodes: [{ nodeType: 3, nodeValue: "Readable text" }],
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      right: 100,
      bottom: 20,
      width: 100,
      height: 20,
    }),
    style: {
      getPropertyValue: (property) => styles.get(property)?.value ?? "",
      getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        styles.set(property, { value, priority }),
      removeProperty: (property) => styles.delete(property),
    },
  };
  globalThis.document = {
    documentElement: root,
    elementsFromPoint: () => [],
    querySelectorAll: () => [element],
  };
  globalThis.getComputedStyle = () => ({
    backgroundColor: "rgb(255, 255, 255)",
    backgroundImage: "none",
    fontSize: "16px",
  });

  try {
    let state = { contrast: "normal" };
    const adjustments = createContrastAdjustments(() => state);
    adjustments.apply();

    for (let index = 0; index < 8; index += 1) {
      state = { contrast: "high" };
      classes.clear();
      classes.add("a11y-contrast-high");
      adjustments.apply();
      assert.equal(styles.get("--a11y-high-contrast-color").value, "#000000");

      state = {
        contrast: index % 2 === 0 ? "dark" : "light",
      };
      classes.clear();
      classes.add(`a11y-contrast-${state.contrast}`);
      adjustments.apply();
      assert.equal(styles.get("--a11y-high-contrast-color"), undefined);
    }
  } finally {
    globalThis.document = originalDocument;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("high contrast refreshes visible dynamic content and stops its watchers", () => {
  const originalGlobals = new Map(
    ["document", "window", "getComputedStyle", "MutationObserver"].map(
      (key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)],
    ),
  );
  const classes = new Set(["a11y-contrast-high"]);
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
  };
  const widgetRoot = {
    contains: (node) => node === widgetRoot || node.insideWidget === true,
  };
  const listeners = new Map();
  const timers = new Map();
  const observers = [];
  let nextTimerId = 1;
  let targets = [];

  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observers.push(this);
    }

    observe() {}

    disconnect() {
      this.disconnected = true;
    }
  }

  const mockWindow = {
    innerWidth: 800,
    innerHeight: 600,
    addEventListener: (type, callback) => {
      const callbacks = listeners.get(type) ?? new Set();
      callbacks.add(callback);
      listeners.set(type, callbacks);
    },
    removeEventListener: (type, callback) => {
      listeners.get(type)?.delete(callback);
    },
    setTimeout: (callback, delay) => {
      assert.equal(delay, 150);
      const id = nextTimerId++;
      timers.set(id, callback);
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
  };
  const makeElement = (top) => {
    const styles = new Map();
    return {
      isConnected: true,
      tagName: "P",
      childNodes: [{ nodeType: 3, nodeValue: "Loaded text" }],
      parentElement: null,
      getBoundingClientRect: () => ({
        left: 10,
        top,
        right: 110,
        bottom: top + 20,
        width: 100,
        height: 20,
      }),
      style: {
        getPropertyValue: (property) => styles.get(property)?.value ?? "",
        getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
        setProperty: (property, value, priority) =>
          styles.set(property, { value, priority }),
        removeProperty: (property) => styles.delete(property),
      },
    };
  };
  const visibleElement = makeElement(40);
  const offscreenElement = makeElement(2000);
  globalThis.window = mockWindow;
  globalThis.MutationObserver = MockMutationObserver;
  globalThis.document = {
    body: {},
    documentElement: root,
    elementsFromPoint: () => [],
    getElementById: () => widgetRoot,
    querySelectorAll: () => targets,
  };
  globalThis.getComputedStyle = () => ({
    backgroundColor: "rgb(255, 255, 255)",
    backgroundImage: "none",
    fontSize: "16px",
  });

  try {
    let state = { contrast: "high" };
    const adjustments = createContrastAdjustments(() => state);
    adjustments.apply();
    adjustments.apply();
    assert.equal(observers.length, 1);
    assert.equal(listeners.get("scroll").size, 1);

    targets = [visibleElement, offscreenElement];
    observers[0].callback([
      {
        target: globalThis.document.body,
        addedNodes: [visibleElement],
        removedNodes: [],
      },
    ]);
    assert.equal(timers.size, 1);
    const [timerId, refresh] = timers.entries().next().value;
    timers.delete(timerId);
    refresh();
    assert.equal(
      visibleElement.style.getPropertyValue("--a11y-high-contrast-color"),
      "#000000",
    );
    assert.equal(
      offscreenElement.style.getPropertyValue("--a11y-high-contrast-color"),
      "",
    );

    observers[0].callback([
      {
        target: widgetRoot,
        addedNodes: [{ insideWidget: true }],
        removedNodes: [],
      },
    ]);
    assert.equal(timers.size, 0);

    state = { contrast: "normal" };
    adjustments.apply();
    assert.equal(observers[0].disconnected, true);
    assert.equal(listeners.get("scroll").size, 0);
    assert.equal(listeners.get("resize").size, 0);
    assert.equal(listeners.get("load").size, 0);
  } finally {
    for (const [key, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test("contrast adjustment samples original backgrounds and restores inline styles", () => {
  const originalDocument = globalThis.document;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-high"]);
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
    style: {
      getPropertyValue: () => "",
      getPropertyPriority: () => "",
      setProperty() {},
      removeProperty() {},
    },
  };
  const styles = new Map([
    ["border-color", { value: "rebeccapurple", priority: "" }],
    ["--a11y-high-contrast-color", { value: "#123456", priority: "" }],
    ["--a11y-high-contrast-outline-color", { value: "#654321", priority: "" }],
    ["-webkit-text-stroke", { value: "1px red", priority: "" }],
    ["text-shadow", { value: "1px 2px red", priority: "" }],
  ]);
  const element = {
    isConnected: true,
    parentElement: null,
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
    }),
    style: {
      getPropertyValue: (property) => styles.get(property)?.value ?? "",
      getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        styles.set(property, { value, priority }),
      removeProperty: (property) => styles.delete(property),
    },
  };
  globalThis.document = {
    documentElement: root,
    elementsFromPoint: () => [],
    querySelectorAll: () => [element],
  };
  let fontSize = "12px";
  globalThis.getComputedStyle = () => {
    assert.equal(classes.has("a11y-contrast-high"), false);
    return {
      backgroundColor: "rgb(255, 0, 0)",
      backgroundImage: "none",
      fontSize,
    };
  };

  try {
    let state = { contrast: "high" };
    const adjustments = createContrastAdjustments(() => state);
    adjustments.apply();
    const appliedColor = styles.get("--a11y-high-contrast-color").value;
    const palette = getHighContrastPalette([255, 0, 0]);
    assert.equal(appliedColor, palette.foreground);
    assert.equal(styles.get("border-color").value, palette.foreground);
    assert.equal(styles.get("-webkit-text-stroke").value, "0 transparent");
    assert.equal(styles.get("text-shadow").value, "none");
    assert.equal(classes.has("a11y-contrast-high"), true);

    state = { contrast: "dark" };
    classes.delete("a11y-contrast-high");
    classes.add("a11y-contrast-dark");
    adjustments.apply();
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#123456");
    assert.equal(styles.get("border-color").value, "rebeccapurple");
    assert.equal(styles.get("-webkit-text-stroke").value, "1px red");

    state = { contrast: "light" };
    classes.delete("a11y-contrast-dark");
    classes.add("a11y-contrast-light");
    adjustments.apply();
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#123456");
    assert.equal(styles.get("-webkit-text-stroke").value, "1px red");

    fontSize = "16px";
    state = { contrast: "high" };
    classes.delete("a11y-contrast-light");
    classes.add("a11y-contrast-high");
    adjustments.apply();
    assert.equal(
      styles.get("--a11y-high-contrast-color").value,
      palette.foreground,
    );
    assert.equal(styles.get("-webkit-text-stroke").value, "0 transparent");
    assert.equal(styles.get("text-shadow").value, "none");

    state = { contrast: "normal" };
    classes.delete("a11y-contrast-high");
    adjustments.apply();
    assert.equal(styles.get("border-color").value, "rebeccapurple");
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#123456");
    assert.equal(
      styles.get("--a11y-high-contrast-outline-color").value,
      "#654321",
    );
    assert.equal(styles.get("-webkit-text-stroke").value, "1px red");
    assert.equal(styles.get("text-shadow").value, "1px 2px red");
  } finally {
    globalThis.document = originalDocument;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("contrast sampling uses a consistent color from readable background images", () => {
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-high"]);
  const image = {
    currentSrc: "https://example.test/background.png",
    src: "https://example.test/background.png",
    complete: true,
    naturalWidth: 100,
    naturalHeight: 100,
  };
  let sampledImage = false;
  const imageCanvasContext = {
    drawImage: (candidate) => {
      sampledImage = true;
      assert.equal(candidate, image);
    },
    getImageData: () => ({ data: [0, 255, 0, 255] }),
  };
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
  };
  const styles = new Map([
    ["paint-order", { value: "markers", priority: "important" }],
  ]);
  const element = {
    isConnected: true,
    parentElement: null,
    tagName: "A",
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
    }),
    style: {
      getPropertyValue: (property) => styles.get(property)?.value ?? "",
      getPropertyPriority: (property) => styles.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        styles.set(property, { value, priority }),
      removeProperty: (property) => styles.delete(property),
    },
  };
  globalThis.document = {
    baseURI: "https://example.test/",
    documentElement: root,
    images: [image],
    createElement: (name) => {
      assert.equal(name, "canvas");
      return {
        set width(value) {},
        set height(value) {},
        getContext: () => imageCanvasContext,
      };
    },
    elementsFromPoint: () => [],
    querySelectorAll: () => [element],
  };
  globalThis.window = { location: { origin: "https://example.test" } };
  globalThis.getComputedStyle = () => ({
    backgroundColor: "rgba(0, 0, 0, 0)",
    backgroundImage: 'url("https://example.test/background.png")',
    fontSize: "40px",
  });

  try {
    const adjustments = createContrastAdjustments(() => ({ contrast: "high" }));
    adjustments.apply();
    assert.equal(sampledImage, true);
    assert.equal(styles.get("--a11y-high-contrast-color").value, "#000000");
    assert.equal(
      styles.get("--a11y-high-contrast-link-color").value,
      "#005fcc",
    );
    assert.equal(
      styles.get("--a11y-high-contrast-outline-color").value,
      "#ffffff",
    );
    assert.equal(
      styles.get("-webkit-text-stroke").value,
      "3.2px var(--a11y-high-contrast-outline-color, #000)",
    );
    assert.equal(styles.get("paint-order").value, "stroke fill");
    assert.equal(styles.get("text-shadow").value, "none");
    adjustments.restore();
    assert.equal(styles.get("paint-order").value, "markers");
    assert.equal(styles.get("paint-order").priority, "important");
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("contrast sampling uses one image-wide color for text over a background image", () => {
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  const originalGetComputedStyle = globalThis.getComputedStyle;
  const classes = new Set(["a11y-contrast-high"]);
  const image = {
    currentSrc: "https://example.test/hero.png",
    src: "https://example.test/hero.png",
    complete: true,
    naturalWidth: 100,
    naturalHeight: 100,
  };
  let sampledImage = false;
  let sampledPoint;
  const imageContext = {
    drawImage: (candidate, x, y) => {
      sampledImage = true;
      assert.equal(candidate, image);
      sampledPoint = [x, y];
    },
    getImageData: () => ({ data: [255, 255, 255, 255] }),
  };
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
  };
  const styleMap = () => {
    const values = new Map();
    return {
      getPropertyValue: (property) => values.get(property)?.value ?? "",
      getPropertyPriority: (property) => values.get(property)?.priority ?? "",
      setProperty: (property, value, priority) =>
        values.set(property, { value, priority }),
      removeProperty: (property) => values.delete(property),
    };
  };
  const stage = {
    parentElement: null,
    contains: (node) => node === text || node === background,
    getBoundingClientRect: () => ({
      left: 10,
      top: 10,
      width: 100,
      height: 24,
      right: 110,
      bottom: 34,
    }),
  };
  const text = {
    isConnected: true,
    parentElement: stage,
    contains: () => false,
    style: styleMap(),
    getBoundingClientRect: () => ({
      left: 10,
      top: 10,
      width: 100,
      height: 24,
      right: 110,
      bottom: 34,
    }),
  };
  const background = {
    parentElement: stage,
    contains: () => false,
    style: styleMap(),
    getBoundingClientRect: () => ({
      left: 10,
      top: 10,
      width: 100,
      height: 24,
      right: 110,
      bottom: 34,
    }),
  };
  stage.children = [background, text];
  globalThis.document = {
    baseURI: "https://example.test/",
    documentElement: root,
    images: [image],
    createElement: () => ({ getContext: () => imageContext }),
    elementsFromPoint: () => [],
    querySelectorAll: () => [text],
  };
  globalThis.window = { location: { origin: "https://example.test" } };
  globalThis.getComputedStyle = (element) => {
    if (element === text) {
      return {
        backgroundColor: "rgba(0, 0, 0, 0)",
        backgroundImage: "none",
        fontSize: "12px",
      };
    }
    if (element === stage) {
      return {
        backgroundColor: "rgba(0, 0, 0, 0)",
        backgroundImage: 'url("https://example.test/hero.png")',
        backgroundSize: "cover",
        backgroundPosition: "50% 50%",
        backgroundRepeat: "no-repeat",
        fontSize: "12px",
      };
    }
    return {
      backgroundColor: "rgba(0, 0, 0, 0)",
      backgroundImage: 'url("https://example.test/hero.png")',
      backgroundSize: "cover",
      backgroundPosition: "50% 50%",
      backgroundRepeat: "no-repeat",
      fontSize: "12px",
    };
  };

  try {
    createContrastAdjustments(() => ({ contrast: "high" })).apply();
    assert.equal(sampledImage, true);
    assert.deepEqual(sampledPoint, [50, 50]);
    assert.equal(
      text.style.getPropertyValue("--a11y-high-contrast-color"),
      "#000000",
    );
    assert.equal(
      text.style.getPropertyValue("--a11y-high-contrast-outline-color"),
      "#ffffff",
    );
    assert.equal(
      text.style.getPropertyValue("-webkit-text-stroke"),
      "2px var(--a11y-high-contrast-outline-color, #000)",
    );
    assert.equal(text.style.getPropertyValue("paint-order"), "stroke fill");
    assert.equal(text.style.getPropertyValue("text-shadow"), "none");
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
    globalThis.getComputedStyle = originalGetComputedStyle;
  }
});

test("reading background themes do not paint over whole content sections", () => {
  const css = buildGlobalCSS(
    { ...baseState, colorTheme: "cream" },
    (key) => key,
  );
  const creamRules = css.slice(
    css.indexOf("body.a11y-background-cream"),
    css.indexOf("body.a11y-word-spacing"),
  );

  assert.match(creamRules, /body\.a11y-background-cream \{/);
  assert.match(creamRules, /:is\(p, li, blockquote\)/);
  assert.doesNotMatch(creamRules, /:is\(main|section|article/);
  assert.doesNotMatch(creamRules, /> :not\(#a11y-widget-root\)/);
});

test("grayscale remains applied with the visual impairment profile", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "vision", contrast: "high", grayscale: true },
    (key) => key,
  );
  assert.ok(
    css.includes(
      `html.a11y-page-filter body > :not(#a11y-widget-root) {
  filter: contrast(1.2) grayscale(1) !important;`,
    ),
  );
});

test("keyboard navigation gives page controls a visible focus indicator", () => {
  const css = buildGlobalCSS({ ...baseState }, (key) => key);
  assert.match(
    css,
    /body:is\([\s\S]*\.a11y-keyboard-navigation[\s\S]*\)\s*:not\(#a11y-widget-root\)\s*:focus-visible\s*\{\s*outline: 3px solid #005fcc !important;/,
  );
});

test("cognitive profile rules exclude the widget root", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "kognitiv" },
    (key) => key,
  );
  const cognitiveRules = css.slice(
    css.indexOf("/* Cognitive */"),
    css.indexOf("/* Epilepsy"),
  );

  assert.match(
    cognitiveRules,
    /body\.a11y-profile-kognitiv:not\(#a11y-widget-root\),\s*body\.a11y-profile-kognitiv:not\(#a11y-widget-root\) \*:not\(#a11y-widget-root\) \{/,
  );
  assert.match(cognitiveRules, /font-family: .* !important;/);
  assert.match(cognitiveRules, /line-height: .* !important;/);
  assert.doesNotMatch(cognitiveRules, /letter-spacing:/);
  assert.doesNotMatch(
    cognitiveRules,
    /body\.a11y-profile-kognitiv\s+#a11y-widget-root/,
  );
});

test("motor and standalone target rules provide enlarged accessible targets", () => {
  const css = buildGlobalCSS(
    { ...baseState, largeTargets: true },
    (key) => key,
  );
  const targetRules = css.slice(
    css.indexOf("/* Larger targets"),
    css.indexOf("/* Cognitive */"),
  );

  assert.ok(
    targetRules.includes(
      'body.a11y-large-targets :not(#a11y-widget-root):is(button, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea, summary,',
    ),
  );
  assert.match(targetRules, /\[role="checkbox"\]/);
  assert.match(targetRules, /\[tabindex\]:not\(\[tabindex="-1"\]\)/);
  assert.match(targetRules, /min-block-size: 48px !important;/);
  assert.match(targetRules, /min-inline-size: 48px !important;/);
  assert.match(targetRules, /touch-action: manipulation !important;/);
  assert.match(targetRules, /padding-block: max\(0\.75em, 12px\) !important;/);
  assert.match(targetRules, /padding-inline: max\(0\.5em, 8px\) !important;/);
  assert.match(targetRules, /data-a11y-target="inline"/);
  assert.match(targetRules, /box-decoration-break: clone !important;/);
  assert.match(targetRules, /data-a11y-target="check"/);
  assert.match(targetRules, /data-a11y-icon-target="true"/);
  assert.match(targetRules, /padding: 12px 18px !important;/);
  assert.match(targetRules, /font-size: max\(1\.15em, 18px\) !important;/);
  assert.doesNotMatch(
    targetRules,
    /body\.a11y-large-targets\s+#a11y-widget-root/,
  );
});

test("motor options emit large cursor, stronger focus, and target spacing CSS", () => {
  const css = buildGlobalCSS(
    {
      ...baseState,
      largeCursor: true,
      strongFocusRing: true,
      targetSpacing: true,
    },
    (key) => key,
  );

  assert.match(
    css,
    /cursor: url\("data:image\/svg\+xml,[^"]+"\) 8 3, auto !important;/,
  );
  assert.match(
    css,
    /body :not\(#a11y-widget-root\):focus-visible\s*\{\s*outline: 4px solid #ff6600 !important;\s*outline-offset: 4px !important;/,
  );
  assert.match(
    css,
    /body :not\(#a11y-widget-root\):is\(a\[href\], area\[href\], button,[\s\S]*?\[tabindex\]:not\(\[tabindex="-1"\]\)\)\s*\{\s*margin: 0\.25em !important;/,
  );
  assert.doesNotMatch(css, /font-size: 1\.1em !important;/);
});

test("text alignment excludes images and elements containing media", () => {
  const css = buildGlobalCSS({ ...baseState }, (key) => key);
  assert.match(
    css,
    /body\.a11y-align-left :not\(#a11y-widget-root\) \*:not\(img\).*:not\(:has\(img, picture, svg, video, canvas, iframe, object, embed\)\)/,
  );
  assert.match(
    css,
    /body\.a11y-align-center :not\(#a11y-widget-root\) \*:not\(img\).*:not\(:has\(img, picture, svg, video, canvas, iframe, object, embed\)\)/,
  );
});

test("epilepsy profile stops animations with animation: none", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "epilepsie" },
    (key) => key,
  );
  const epilepsyRules = css.slice(
    css.indexOf("/* Epilepsy – kill animations */"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(epilepsyRules, /animation:\s*none\s*!important;/);
  assert.match(epilepsyRules, /transition-duration:\s*0\.001s\s*!important;/);
  assert.match(epilepsyRules, /\*::marker/);
  assert.doesNotMatch(epilepsyRules, /animation-duration:/);
  assert.doesNotMatch(epilepsyRules, /animation-iteration-count:/);
});

test("epilepsy profile neutralizes parallax and marquee/blink", () => {
  const css = buildGlobalCSS(
    { ...baseState, profile: "epilepsie" },
    (key) => key,
  );
  const epilepsyRules = css.slice(
    css.indexOf("/* Epilepsy – kill animations */"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(
    epilepsyRules,
    /body\.a11y-profile-epilepsie\s+:not\(#a11y-widget-root\)\s+:is\(\[data-parallax\],\s*\[class\*="parallax"\]\)/,
  );
  assert.match(epilepsyRules, /background-attachment:\s*scroll\s*!important;/);
  assert.match(epilepsyRules, /transform:\s*none\s*!important;/);
  assert.match(epilepsyRules, /marquee/);
  assert.match(epilepsyRules, /blink/);
  assert.match(epilepsyRules, /animation:\s*none\s*!important;/);
});

test("prefers-reduced-motion uses animation: none", () => {
  const css = buildGlobalCSS(baseState, (key) => key);
  const mediaRules = css.slice(
    css.indexOf("@media (prefers-reduced-motion: reduce)"),
    css.indexOf("/* ── Contrast modes"),
  );

  assert.match(mediaRules, /animation:\s*none\s*!important;/);
  assert.match(mediaRules, /transition-duration:\s*0\.001s\s*!important;/);
  assert.match(mediaRules, /\*::marker/);
  assert.doesNotMatch(mediaRules, /animation-duration:/);
});
