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

function makeElement(textContent, lang = null) {
  const languageElement =
    lang === null
      ? null
      : {
          getAttribute: (name) => (name === "lang" ? lang : null),
        };
  return {
    textContent,
    closest: (selector) => (selector === "[lang]" ? languageElement : null),
  };
}

function runSpeech({
  selectedText = "",
  selectionStart = 0,
  selectedLanguage = null,
  paragraph = null,
  stateLanguage = "en-US",
} = {}) {
  const selectedSource = "First sentence. Second sentence.";
  const page = makeElement("Page text must not be read automatically.");
  const paragraphElement = paragraph ?? makeElement(selectedSource);
  const selectedLanguageElement =
    selectedLanguage === null
      ? null
      : {
          getAttribute: (name) => (name === "lang" ? selectedLanguage : null),
        };
  const sourceElement = {
    closest(selector) {
      if (selector === "p, li, blockquote, figcaption, td, th")
        return paragraphElement;
      if (selector === "[lang]") return selectedLanguageElement;
      return null;
    },
  };
  const textNode = {
    nodeType: 3,
    nodeValue: selectedSource,
    parentElement: sourceElement,
  };
  const range = {
    start: 0,
    end: selectedSource.length,
    selectNodeContents(root) {
      this.start = 0;
      this.end = root.textContent.length;
    },
    setStart(_node, offset) {
      this.start = offset;
    },
    setEnd(_node, offset) {
      this.end = offset;
    },
    toString() {
      return selectedSource.slice(this.start, this.end);
    },
    commonAncestorContainer: textNode,
    startContainer: textNode,
    startOffset: selectionStart,
  };
  let spokenUtterance = null;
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
      rangeCount: selectedText ? 1 : 0,
      isCollapsed: !selectedText,
      getRangeAt: () => range,
      toString: () => selectedText,
    }),
    speechSynthesis: {
      paused: false,
      speaking: false,
      speak: (utterance) => {
        spokenUtterance = utterance;
      },
    },
  };
  globalThis.document = {
    body: page,
    createRange: () => ({
      start: 0,
      end: selectedSource.length,
      selectNodeContents(root) {
        this.start = 0;
        this.end = root.textContent.length;
      },
      setStart(_node, offset) {
        this.start = offset;
      },
      setEnd(_node, offset) {
        this.end = offset;
      },
      toString() {
        return selectedSource.slice(this.start, this.end);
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
      () => ({
        language: stateLanguage,
        speechRate: 1,
        highlightSentence: false,
      }),
      (key) => key,
      () => paragraph,
    );
    speech.start();
    return {
      spokenText: spokenUtterance?.text ?? "",
      spokenLanguage: spokenUtterance?.lang ?? "",
      statusText,
    };
  } finally {
    for (const [key, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}

test("selected text takes priority and uses its closest language", () => {
  const start = "First sentence. ".length;
  assert.deepEqual(
    runSpeech({
      selectionStart: start,
      selectedText: "Second",
      selectedLanguage: "fr-CA",
      paragraph: makeElement("Paragraph fallback text."),
    }),
    {
      spokenText: "Second",
      spokenLanguage: "fr-CA",
      statusText: "speechRunning",
    },
  );
});

test("the current paragraph is read when there is no selection", () => {
  assert.deepEqual(
    runSpeech({
      paragraph: makeElement("Current paragraph.", "es-MX"),
    }),
    {
      spokenText: "Current paragraph.",
      spokenLanguage: "es-MX",
      statusText: "speechRunning",
    },
  );
});

test("nothing is read aloud without selected text or a current paragraph", () => {
  assert.deepEqual(runSpeech(), {
    spokenText: "",
    spokenLanguage: "",
    statusText: "noReadableText",
  });
});

test("speech language falls back to the selected widget language", () => {
  assert.deepEqual(
    runSpeech({
      selectedText: "First",
      stateLanguage: "de-DE",
    }),
    {
      spokenText: "First",
      spokenLanguage: "de-DE",
      statusText: "speechRunning",
    },
  );
});
