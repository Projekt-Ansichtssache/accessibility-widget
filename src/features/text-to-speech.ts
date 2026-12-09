import { CONFIG } from "../core/config";
import { detectLanguage } from "../core/language";
import type { TranslationKey, Translator, WidgetState } from "../types";

interface SentenceSpan {
  start: number;
  end: number;
}

interface HighlightRegistry {
  delete(name: string): void;
  set(name: string, highlight: unknown): void;
}

type HighlightConstructor = new (...ranges: Range[]) => unknown;

type SpeechStatusKey = Extract<
  TranslationKey,
  | "speechUnsupported"
  | "speechResumed"
  | "noReadableText"
  | "speechFinished"
  | "speechStartFailed"
  | "speechRunning"
  | "speechPaused"
  | "speechStopped"
  | "speechLocalVoiceUnavailable"
>;

interface SpeechSource {
  root: Node;
  text: string;
  offset: number;
  languageElement: Element | null;
}

function preferredVoice(
  voices: SpeechSynthesisVoice[],
  language: string,
  selectedVoice: string,
): SpeechSynthesisVoice | undefined {
  const selected = voices.find(
    (voice) => voice.localService && voice.voiceURI === selectedVoice,
  );
  if (selected) return selected;

  const normalizedLanguage = language.replace(/_/g, "-").toLowerCase();
  const languagePrefix = normalizedLanguage.split("-")[0];
  const candidates = voices
    .map((voice) => {
      if (!voice.localService) return { voice, score: 0 };
      const voiceLanguage = voice.lang.replace(/_/g, "-").toLowerCase();
      if (
        voiceLanguage !== languagePrefix &&
        !voiceLanguage.startsWith(`${languagePrefix}-`)
      ) {
        return { voice, score: 0 };
      }

      const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
      let score = voiceLanguage === normalizedLanguage ? 11 : 1;
      if (/natural|neural/.test(name)) score += 100;
      if (/premium|enhanced/.test(name)) score += 70;
      if (/google/.test(name)) score += 30;
      if (/microsoft/.test(name)) score += 25;
      return { voice, score };
    })
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score);

  return candidates[0]?.voice;
}

function createTextRange(root: Node, start: number, end: number): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      return parent &&
        !parent.closest(
          `#${CONFIG.widgetId}, script, style, noscript, [aria-hidden="true"]`,
        )
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  let offset = 0;
  let startNode: Text | null = null;
  let endNode: Text | null = null;
  let startOffset = 0;
  let endOffset = 0;

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const nextOffset = offset + (node.nodeValue ?? "").length;
    if (!startNode && start <= nextOffset) {
      startNode = node;
      startOffset = Math.max(0, start - offset);
    }
    if (startNode && end <= nextOffset) {
      endNode = node;
      endOffset = Math.max(0, end - offset);
      break;
    }
    offset = nextOffset;
  }

  if (!startNode || !endNode) return null;
  const range = document.createRange();
  range.setStart(
    startNode,
    Math.min(startOffset, startNode.nodeValue?.length ?? 0),
  );
  range.setEnd(endNode, Math.min(endOffset, endNode.nodeValue?.length ?? 0));
  return range;
}

/** Web Speech API wrapper with optional sentence highlighting. */
export function createTextToSpeech(
  status: HTMLElement,
  getState: () => WidgetState,
  t: Translator,
  getCurrentParagraph: () => Element | null = () => null,
) {
  let utterance: SpeechSynthesisUtterance | null = null;
  let speechRoot: Node | null = null;
  let baseOffset = 0;
  let sentences: SentenceSpan[] = [];
  let statusKey: SpeechStatusKey | null = null;

  function setStatus(key: SpeechStatusKey): void {
    statusKey = key;
    status.textContent = t(key);
  }

  function clearHighlight(): void {
    const css = (
      window as Window & { CSS?: { highlights?: HighlightRegistry } }
    ).CSS;
    css?.highlights?.delete("a11y-speech");
  }

  function highlightSentence(charIndex: number): void {
    const css = (
      window as Window & { CSS?: { highlights?: HighlightRegistry } }
    ).CSS;
    const HighlightClass = (
      window as Window & { Highlight?: HighlightConstructor }
    ).Highlight;
    if (
      !getState().highlightSentence ||
      baseOffset < 0 ||
      !css?.highlights ||
      !HighlightClass
    ) {
      return;
    }

    const sentence = sentences.find(
      (item) => charIndex >= item.start && charIndex <= item.end,
    );
    if (!sentence || !speechRoot) return;
    const range = createTextRange(
      speechRoot,
      baseOffset + sentence.start,
      baseOffset + sentence.end,
    );
    if (range) css.highlights.set("a11y-speech", new HighlightClass(range));
  }

  function getSource(): SpeechSource {
    const selection = window.getSelection();
    if (
      selection?.rangeCount &&
      !selection.isCollapsed &&
      selection.toString().trim()
    ) {
      const range = selection.getRangeAt(0);
      const ancestor = range.commonAncestorContainer;
      const element =
        ancestor.nodeType === Node.ELEMENT_NODE
          ? (ancestor as Element)
          : ancestor.parentElement;
      const root =
        element?.closest(CONFIG.textSelectors) ||
        element?.closest("main, [role='main'], article") ||
        document.body;
      let offset = -1;
      try {
        const prefix = document.createRange();
        prefix.selectNodeContents(root);
        prefix.setEnd(range.startContainer, range.startOffset);
        offset = prefix.toString().length;
      } catch {
        // Sentence highlighting is unavailable if the selection is outside the root.
      }
      return {
        root,
        text: selection.toString(),
        offset,
        languageElement: element?.closest("[lang]") ?? null,
      };
    }

    const paragraph = getCurrentParagraph();
    const text = paragraph?.textContent ?? "";
    if (paragraph && text.trim()) {
      return {
        root: paragraph,
        text,
        offset: 0,
        languageElement: paragraph.closest("[lang]"),
      };
    }

    return {
      root: document.body,
      text: "",
      offset: -1,
      languageElement: null,
    };
  }

  function start(): void {
    if (
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      setStatus("speechUnsupported");
      return;
    }
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus("speechResumed");
      return;
    }
    if (window.speechSynthesis.speaking) return;

    const source = getSource();
    if (!source.text.trim()) {
      setStatus("noReadableText");
      return;
    }

    speechRoot = source.root;
    baseOffset = source.offset;
    sentences = [];
    const sentencePattern = /[^.!?。！？]+(?:[.!?。！？]+|$)/g;
    let match: RegExpExecArray | null;
    while ((match = sentencePattern.exec(source.text))) {
      sentences.push({
        start: match.index,
        end: match.index + match[0].length,
      });
    }

    utterance = new SpeechSynthesisUtterance(source.text);
    utterance.lang =
      source.languageElement?.getAttribute("lang")?.trim() ||
      detectLanguage(getState().language);
    const voices = window.speechSynthesis.getVoices();
    const voice = preferredVoice(
      voices,
      utterance.lang,
      getState().speechVoice,
    );
    if (!voice) {
      setStatus("speechLocalVoiceUnavailable");
      return;
    }
    utterance.voice = voice;
    utterance.rate = getState().speechRate;
    utterance.onboundary = (event) => highlightSentence(event.charIndex || 0);
    utterance.onend = () => {
      clearHighlight();
      setStatus("speechFinished");
    };
    utterance.onerror = () => {
      clearHighlight();
      setStatus("speechStartFailed");
    };

    window.speechSynthesis.speak(utterance);
    setStatus("speechRunning");
  }

  function pause(): void {
    if (!window.speechSynthesis?.speaking) return;
    window.speechSynthesis.pause();
    setStatus("speechPaused");
  }

  function stop(): void {
    window.speechSynthesis?.cancel();
    clearHighlight();
    setStatus("speechStopped");
  }

  function syncHighlight(): void {
    if (!getState().highlightSentence) clearHighlight();
  }

  return {
    start,
    pause,
    stop,
    getVoices: () => window.speechSynthesis?.getVoices() ?? [],
    clearHighlight,
    syncHighlight,
    refreshText: () => {
      // Keep the last reported status in the currently active language.
      if (statusKey) status.textContent = t(statusKey);
    },
  };
}
