import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "motion-reduction.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createMotionReduction } = await import(moduleUrl);

class MockElement {
  constructor() {
    this.nodeType = 1;
    this.attributes = new Map();
    this.children = [];
  }

  matches(selector) {
    return selector === "video[autoplay]" && this.hasAttribute("autoplay");
  }

  querySelectorAll() {
    return [];
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  toggleAttribute(name, enabled) {
    if (enabled) this.setAttribute(name, "");
    else this.removeAttribute(name);
  }

  closest() {
    return null;
  }
}

class MockVideo extends MockElement {
  constructor(autoplayAttribute = null, paused = true) {
    super();
    if (autoplayAttribute !== null)
      this.setAttribute("autoplay", autoplayAttribute);
    this.paused = paused;
    this.ended = false;
    this.isConnected = true;
    this.pauseCalls = 0;
    this.playCalls = 0;
  }

  pause() {
    this.pauseCalls += 1;
    this.paused = true;
  }

  play() {
    this.playCalls += 1;
    this.paused = false;
    return Promise.resolve();
  }
}

function createMockDocument(videos) {
  const documentElement = new MockElement();
  return {
    documentElement,
    querySelectorAll: (selector) =>
      selector === "video[autoplay]"
        ? videos.filter((video) => video.hasAttribute("autoplay"))
        : [],
    getAnimations: () => [],
  };
}

function withMotionGlobals(videos, run) {
  const mutationObservers = [];
  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      mutationObservers.push(this);
    }

    observe(target, options) {
      this.target = target;
      this.options = options;
    }

    disconnect() {
      this.disconnected = true;
    }
  }

  const originals = new Map();
  const globals = {
    document: createMockDocument(videos),
    window: { matchMedia: () => ({ matches: false }) },
    Node: { ELEMENT_NODE: 1 },
    Element: MockElement,
    HTMLVideoElement: MockVideo,
    MutationObserver: MockMutationObserver,
  };
  Object.entries(globals).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value,
    });
  });

  try {
    run({ document: globals.document, mutationObservers });
  } finally {
    originals.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    });
  }
}

function createMotion(state) {
  const host = new MockElement();
  const motion = createMotionReduction(
    () => state,
    () => host,
  );
  return { motion, host };
}

test("only videos with autoplay are paused during motion reduction", () => {
  const playingVideo = new MockVideo("", false);
  const waitingVideo = new MockVideo("autoplay", true);
  const ordinaryVideo = new MockVideo(null, false);

  withMotionGlobals(
    [playingVideo, waitingVideo, ordinaryVideo],
    ({ document }) => {
      const { motion } = createMotion({
        profile: null,
        reduceDistractions: true,
      });

      motion.applyGlobal();

      assert.equal(playingVideo.pauseCalls, 1);
      assert.equal(playingVideo.hasAttribute("autoplay"), false);
      assert.equal(waitingVideo.pauseCalls, 1);
      assert.equal(waitingVideo.hasAttribute("autoplay"), false);
      assert.equal(ordinaryVideo.pauseCalls, 0);
      assert.equal(ordinaryVideo.paused, false);
      assert.ok(document.documentElement);
    },
  );
});

test("reduction restores autoplay attributes and prior playback state", () => {
  const playingVideo = new MockVideo("original-value", false);
  const pausedVideo = new MockVideo("autoplay", true);
  playingVideo.isConnected = false;

  withMotionGlobals([playingVideo, pausedVideo], ({ mutationObservers }) => {
    const state = { profile: null, reduceDistractions: true };
    const { motion } = createMotion(state);
    motion.applyGlobal();

    state.reduceDistractions = false;
    motion.applyGlobal();

    assert.equal(playingVideo.getAttribute("autoplay"), "original-value");
    assert.equal(playingVideo.playCalls, 1);
    assert.equal(playingVideo.paused, false);
    assert.equal(pausedVideo.getAttribute("autoplay"), "autoplay");
    assert.equal(pausedVideo.playCalls, 0);
    assert.equal(pausedVideo.paused, true);
    assert.equal(mutationObservers[0].disconnected, true);
  });
});

test("dynamically added autoplay videos are paused and restored", () => {
  const videos = [];

  withMotionGlobals(videos, ({ mutationObservers }) => {
    const state = { profile: null, reduceDistractions: true };
    const { motion } = createMotion(state);
    motion.applyGlobal();
    const video = new MockVideo("", false);
    videos.push(video);

    mutationObservers[0].callback([{ addedNodes: [video], removedNodes: [] }]);

    assert.equal(video.pauseCalls, 1);
    assert.equal(video.hasAttribute("autoplay"), false);

    state.reduceDistractions = false;
    motion.resume();

    assert.equal(video.getAttribute("autoplay"), "");
    assert.equal(video.playCalls, 1);
    assert.equal(mutationObservers[0].disconnected, true);
  });
});
