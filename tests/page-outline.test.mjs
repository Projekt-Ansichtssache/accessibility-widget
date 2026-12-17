import assert from "node:assert/strict";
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

const [{ createPageOutline }, { createDynamicContent }] = await Promise.all([
  bundleModule("src/features/page-outline.ts"),
  bundleModule("src/features/dynamic-content.ts"),
]);

class MockClassList {
  values = new Set();

  add(value) {
    this.values.add(value);
  }

  remove(value) {
    this.values.delete(value);
  }

  contains(value) {
    return this.values.has(value);
  }
}

class MockElement {
  constructor(tagName = "DIV", textContent = "", top = 0) {
    this.nodeType = 1;
    this.tagName = tagName;
    this.textContent = textContent;
    this.top = top;
    this.id = "";
    this.style = {};
    this.classList = new MockClassList();
    this.attributes = new Map();
    this.children = [];
    this.parentElement = null;
    this.listeners = new Map();
    this.scrollOptions = null;
    this.focusOptions = null;
  }

  matches(selector) {
    return selector
      .split(",")
      .map((item) => item.trim())
      .some((item) => {
        if (/^h[1-6]$/i.test(item)) return this.tagName === item.toUpperCase();
        if (["main", "nav", "search", "footer"].includes(item))
          return this.tagName === item.toUpperCase();
        return (
          item === '[role="search"]' && this.getAttribute("role") === "search"
        );
      });
  }

  querySelector() {
    return null;
  }

  closest(selector) {
    let current = this;
    while (current) {
      if (selector === "#a11y-widget-root" && current.id === "a11y-widget-root")
        return current;
      current = current.parentElement;
    }
    return null;
  }

  getBoundingClientRect() {
    return { top: this.top, bottom: this.top + 30 };
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
    if (name === "id") this.id = value;
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
    if (name === "id") this.id = "";
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  addEventListener(type, listener, options) {
    this.listeners.set(type, { listener, options });
  }

  scrollIntoView(options) {
    this.scrollOptions = options;
  }

  focus(options) {
    this.focusOptions = options;
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
  }

  replaceChildren() {
    this.children = [];
  }
}

function makeDocument(headings) {
  const body = new MockElement("BODY");
  return {
    body,
    querySelectorAll: (selector) =>
      headings.filter((element) => element.matches(selector)),
    getElementById: (id) =>
      headings.find((heading) => heading.id === id) ?? null,
    createElement: () => new MockElement("A"),
  };
}

function withGlobals(values, run) {
  const originals = new Map();
  Object.entries(values).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value,
    });
  });

  try {
    run();
  } finally {
    originals.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
}

test("outline marks the current heading and clears its state when disabled", () => {
  const headings = [
    new MockElement("H1", "First section", 100),
    new MockElement("H2", "Second section", 500),
  ];
  const document = makeDocument(headings);
  const intersectionObservers = [];
  const resizeListeners = new Set();

  class MockIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.disconnected = false;
      this.targets = [];
      intersectionObservers.push(this);
    }

    observe(target) {
      this.targets.push(target);
    }

    disconnect() {
      this.disconnected = true;
    }

    trigger() {
      this.callback([]);
    }
  }

  withGlobals(
    {
      document,
      window: {
        innerHeight: 1000,
        addEventListener: (_type, listener) => resizeListeners.add(listener),
        removeEventListener: (_type, listener) =>
          resizeListeners.delete(listener),
      },
      IntersectionObserver: MockIntersectionObserver,
    },
    () => {
      let summaryMode = true;
      const outlineElement = new MockElement();
      const outline = createPageOutline(
        outlineElement,
        () => ({ summaryMode }),
        { shouldReduceMotion: () => true },
      );

      outline.update();
      assert.equal(
        outlineElement.children[0].getAttribute("aria-current"),
        "location",
      );
      assert.equal(
        outlineElement.children[0].classList.contains("current"),
        true,
      );
      assert.equal(
        outlineElement.children[1].getAttribute("aria-current"),
        null,
      );

      headings[0].top = -400;
      headings[1].top = -10;
      intersectionObservers[0].trigger();
      assert.equal(
        outlineElement.children[0].getAttribute("aria-current"),
        null,
      );
      assert.equal(
        outlineElement.children[1].getAttribute("aria-current"),
        "location",
      );
      assert.equal(
        outlineElement.children[1].classList.contains("current"),
        true,
      );

      summaryMode = false;
      outline.update();
      assert.equal(outlineElement.hidden, true);
      assert.equal(outlineElement.children.length, 0);
      assert.equal(headings[0].id, "");
      assert.equal(headings[1].id, "");
      assert.equal(intersectionObservers[0].disconnected, true);
      assert.equal(resizeListeners.size, 0);
    },
  );
});

test("outline includes only visible headings and landmarks and focuses selected target", () => {
  const heading = new MockElement("H2", "Visible heading", 100);
  heading.style.scrollMarginTop = "80px";
  const hiddenAttribute = new MockElement("H3", "Hidden attribute");
  hiddenAttribute.setAttribute("hidden", "");
  const hiddenStyle = new MockElement("MAIN", "Hidden main");
  const navigation = new MockElement("NAV", "Navigation text");
  navigation.setAttribute("aria-label", "Primary navigation");
  const search = new MockElement("DIV", "Search");
  search.setAttribute("role", "search");
  const widgetHeading = new MockElement("H1", "Widget heading");
  const widget = new MockElement("DIV");
  widget.id = "a11y-widget-root";
  widgetHeading.parentElement = widget;
  const headings = [
    heading,
    hiddenAttribute,
    hiddenStyle,
    navigation,
    search,
    widgetHeading,
  ];
  const document = makeDocument(headings);
  const originalGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (element) => ({
    display: element === hiddenStyle ? "none" : "block",
    visibility: "visible",
  });
  try {
    withGlobals({ document, window: { innerHeight: 1000 } }, () => {
      const outlineElement = new MockElement();
      createPageOutline(outlineElement, () => ({ summaryMode: true }), {
        shouldReduceMotion: () => true,
      }).update();

      assert.deepEqual(
        outlineElement.children.map((link) => link.textContent),
        ["Visible heading", "Primary navigation", "Search"],
      );
      const select = outlineElement.children[0].listeners.get("click").listener;
      select({ preventDefault() {} });
      assert.deepEqual(heading.scrollOptions, {
        behavior: "auto",
        block: "start",
      });
      assert.deepEqual(heading.focusOptions, { preventScroll: true });
      assert.equal(heading.getAttribute("tabindex"), "-1");
      heading.listeners.get("blur").listener();
      assert.equal(heading.hasAttribute("tabindex"), false);
    });
  } finally {
    if (originalGetComputedStyle)
      globalThis.getComputedStyle = originalGetComputedStyle;
    else delete globalThis.getComputedStyle;
  }
});

test("dynamic heading changes are coalesced and disabling the outline cleans up", () => {
  const headings = [new MockElement("H1", "Existing section", 100)];
  const document = makeDocument(headings);
  const mutationObservers = [];
  const intersectionObservers = [];
  const animationFrames = new Map();
  const cancelledFrames = [];
  const resizeListeners = new Set();
  let nextFrame = 0;

  class MockIntersectionObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      intersectionObservers.push(this);
    }

    observe() {}

    disconnect() {
      this.disconnected = true;
    }
  }

  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      mutationObservers.push(this);
    }

    observe() {}

    disconnect() {
      this.disconnected = true;
    }
  }

  const window = {
    innerHeight: 1000,
    addEventListener: (_type, listener) => resizeListeners.add(listener),
    removeEventListener: (_type, listener) => resizeListeners.delete(listener),
    requestAnimationFrame(callback) {
      const id = ++nextFrame;
      animationFrames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      cancelledFrames.push(id);
      animationFrames.delete(id);
    },
  };

  withGlobals(
    {
      document,
      window,
      Node: { ELEMENT_NODE: 1 },
      Element: MockElement,
      IntersectionObserver: MockIntersectionObserver,
      MutationObserver: MockMutationObserver,
    },
    () => {
      const state = {
        summaryMode: true,
        bionicReading: false,
        readingTime: false,
        collapseLongParagraphs: false,
        highlightParagraph: false,
      };
      const outlineElement = new MockElement();
      const pageOutline = createPageOutline(outlineElement, () => state, {
        shouldReduceMotion: () => true,
      });
      let outlineUpdates = 0;
      const dynamic = createDynamicContent({
        getState: () => state,
        motion: {
          shouldReduceMotion: () => false,
          pauseWithin() {},
          pauseAnimationsWithin() {},
          resume() {},
        },
        textAdjustments: { applyDynamic() {} },
        bionic: { apply() {}, restore() {} },
        collapsible: { update() {} },
        motorTargets: { update() {}, restore() {} },
        outline: {
          update() {
            outlineUpdates += 1;
            pageOutline.update();
          },
        },
        readingTime: { schedule() {} },
      });

      dynamic.update();
      assert.equal(outlineUpdates, 1);
      const mutationObserver = mutationObservers[0];
      const addedHeading = new MockElement("H2", "Added section", 400);
      const anotherHeading = new MockElement("H3", "Nested section", 700);
      headings.push(addedHeading, anotherHeading);
      mutationObserver.callback([
        {
          target: document.body,
          addedNodes: [addedHeading, anotherHeading],
          removedNodes: [],
        },
      ]);

      assert.equal(animationFrames.size, 1);
      assert.equal(outlineUpdates, 1);
      const [frameId, frame] = animationFrames.entries().next().value;
      animationFrames.delete(frameId);
      frame();
      while (animationFrames.size) {
        const [nextFrameId, nextFrame] = animationFrames.entries().next().value;
        animationFrames.delete(nextFrameId);
        nextFrame();
      }
      assert.equal(outlineUpdates, 2);
      assert.equal(outlineElement.children.length, 3);

      mutationObserver.callback([
        {
          target: document.body,
          addedNodes: [new MockElement("DIV", "Unrelated content")],
          removedNodes: [],
        },
      ]);
      while (animationFrames.size) {
        const [nextFrameId, nextFrame] = animationFrames.entries().next().value;
        animationFrames.delete(nextFrameId);
        nextFrame();
      }
      assert.equal(outlineUpdates, 2);

      const removedHeading = headings.pop();
      mutationObserver.callback([
        {
          target: document.body,
          addedNodes: [],
          removedNodes: [removedHeading],
        },
      ]);
      assert.equal(animationFrames.size, 1);
      const [removeFrameId, removeFrame] = animationFrames
        .entries()
        .next().value;
      animationFrames.delete(removeFrameId);
      removeFrame();
      while (animationFrames.size) {
        const [nextFrameId, nextFrame] = animationFrames.entries().next().value;
        animationFrames.delete(nextFrameId);
        nextFrame();
      }
      assert.equal(outlineUpdates, 3);
      assert.equal(outlineElement.children.length, 2);

      const pendingHeading = new MockElement("H2", "Pending section", 600);
      headings.push(pendingHeading);
      mutationObserver.callback([
        {
          target: document.body,
          addedNodes: [pendingHeading],
          removedNodes: [],
        },
      ]);
      assert.equal(animationFrames.size, 1);

      state.summaryMode = false;
      dynamic.update();
      assert.equal(cancelledFrames.length, 1);
      assert.equal(mutationObserver.disconnected, true);
      assert.equal(outlineElement.hidden, true);
      assert.equal(outlineElement.children.length, 0);
      assert.equal(intersectionObservers.at(-1).disconnected, true);
      assert.equal(resizeListeners.size, 0);
      assert.equal(outlineUpdates, 4);
      assert.equal(removedHeading.id, "");
    },
  );
});
