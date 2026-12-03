import assert from "node:assert/strict";
import { build } from "esbuild";
import test from "node:test";

const bundled = await build({
  entryPoints: ["src/features/text-to-speech.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createTextToSpeech } = await import(moduleUrl);

function runWithSelection(position, selectedText) {
  const text = "First sentence. Second sentence.";
  const root = { textContent: text };
  const textNode = {
    nodeType: 3,
    nodeValue: text,
    parentElement: {
      closest: () => root,
    },
  };
  const range = {
    start: 0,
    end: text.length,
    selectNodeContents() {
      this.start = 0;
      this.end = text.length;
    },
    setStart(_node, offset) {
      this.start = offset;
    },
    setEnd(_node, offset) {
      this.end = offset;
    },
    toString() {
      return text.slice(this.start, this.end);
    },
    commonAncestorContainer: textNode,
    startContainer: textNode,
    startOffset: position,
  };
  let spokenText = "";
  let statusText = "";
  const globals = ["window", "document", "Node", "SpeechSynthesisUtterance"];
  const original = new Map(
    globals.map((key) => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ]),
  );
  globalThis.Node = { ELEMENT_NODE: 1 };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(value) {
      this.text = value;
    }
  };
  globalThis.window = {
    getSelection: () => ({
      rangeCount: 1,
      isCollapsed: !selectedText,
      getRangeAt: () => range,
      toString: () => selectedText,
    }),
    speechSynthesis: {
      paused: false,
      speaking: false,
      speak: (utterance) => {
        spokenText = utterance.text;
      },
    },
  };
  globalThis.document = {
    body: root,
    createRange: () => ({
      start: 0,
      end: text.length,
      selectNodeContents() {
        this.start = 0;
        this.end = text.length;
      },
      setStart(_node, offset) {
        this.start = offset;
      },
      setEnd(_node, offset) {
        this.end = offset;
      },
      toString() {
        return text.slice(this.start, this.end);
      },
    }),
  };

  try {
    const speech = createTextToSpeech(
      {
        set textContent(value) {
          statusText = value;
        },
      },
      () => ({ language: "en-US", speechRate: 1, highlightSentence: false }),
      (key) => key,
    );
    speech.start();
    return { spokenText, statusText };
  } finally {
    for (const [key, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}

test("only the selected text is read aloud", () => {
  const start = "First sentence. ".length;
  assert.equal(runWithSelection(start, "Second").spokenText, "Second");
});

test("nothing is read aloud without a selected text range", () => {
  const start = "First sentence. ".length;
  assert.deepEqual(runWithSelection(start, ""), {
    spokenText: "",
    statusText: "noReadableText",
  });
});
