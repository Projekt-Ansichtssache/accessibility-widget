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
  voices = null,
  selectedVoice = "auto",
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
  const voiceList = (
    voices ?? [
      { name: "System English", voiceURI: "en", lang: "en-US" },
      { name: "System French", voiceURI: "fr", lang: "fr-CA" },
      { name: "System Spanish", voiceURI: "es", lang: "es-MX" },
      { name: "System German", voiceURI: "de", lang: "de-DE" },
    ]
  ).map((voice) =>
    typeof voice === "string"
      ? {
          name: voice,
          voiceURI: voice,
          lang: voice.includes("Deutsch") ? "de-DE" : "en-US",
          localService: true,
        }
      : { ...voice, localService: voice.localService ?? true },
  );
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
      getVoices: () => voiceList,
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
        speechVoice: selectedVoice,
        highlightSentence: false,
      }),
      (key) => key,
      () => paragraph,
    );
    speech.start();
    return {
      spokenText: spokenUtterance?.text ?? "",
      spokenLanguage: spokenUtterance?.lang ?? "",
      spokenVoice: spokenUtterance?.voice?.name ?? "",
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
      spokenVoice: "System French",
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
      spokenVoice: "System Spanish",
      statusText: "speechRunning",
    },
  );
});

test("nothing is read aloud without selected text or a current paragraph", () => {
  assert.deepEqual(runSpeech(), {
    spokenText: "",
    spokenLanguage: "",
    spokenVoice: "",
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
      spokenVoice: "System German",
      statusText: "speechRunning",
    },
  );
});

test("prefers an available natural voice matching the spoken language", () => {
  assert.deepEqual(
    runSpeech({
      paragraph: makeElement("Current paragraph.", "en-US"),
      voices: [
        "Microsoft David",
        "Microsoft Jenny (Natural)",
        "Google US English",
      ],
    }),
    {
      spokenText: "Current paragraph.",
      spokenLanguage: "en-US",
      spokenVoice: "Microsoft Jenny (Natural)",
      statusText: "speechRunning",
    },
  );
});

test("uses a specifically selected local voice", () => {
  assert.deepEqual(
    runSpeech({
      paragraph: makeElement("Current paragraph.", "en-US"),
      selectedVoice: "google-en",
      voices: [
        {
          name: "System English",
          voiceURI: "system-en",
          lang: "en-US",
          localService: true,
        },
        {
          name: "Google English",
          voiceURI: "google-en",
          lang: "en-US",
          localService: true,
        },
      ],
    }),
    {
      spokenText: "Current paragraph.",
      spokenLanguage: "en-US",
      spokenVoice: "Google English",
      statusText: "speechRunning",
    },
  );
});

test("does not use a remote voice when offline voices are unavailable", () => {
  assert.deepEqual(
    runSpeech({
      paragraph: makeElement("Current paragraph.", "en-US"),
      selectedVoice: "online",
      voices: [
        {
          name: "Online Neural Voice",
          voiceURI: "online",
          lang: "en-US",
          localService: false,
        },
      ],
    }),
    {
      spokenText: "",
      spokenLanguage: "",
      spokenVoice: "",
      statusText: "speechLocalVoiceUnavailable",
    },
  );
});
