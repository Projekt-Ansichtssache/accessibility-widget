import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "features", "bionic-reading.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { createBionicReading } = await import(moduleUrl);

class MockText {
  constructor(value) {
    this.nodeType = 3;
    this.nodeValue = value;
    this.parentNode = null;
    this.parentElement = null;
  }

  replaceWith(replacement) {
    const siblings = this.parentNode.children;
    const index = siblings.indexOf(this);
    if (index < 0) return;
    replacement.parentNode = this.parentNode;
    replacement.parentElement = this.parentNode;
    siblings.splice(index, 1, replacement);
    this.parentNode = null;
    this.parentElement = null;
  }
}

class MockElement {
  constructor(tagName = "div", attributes = {}) {
    this.nodeType = 1;
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map(Object.entries(attributes));
    this.children = [];
    this.parentNode = null;
    this.parentElement = null;
    this.className = attributes.class ?? "";
    this.id = attributes.id ?? "";
  }

  get textContent() {
    return this.children
      .map((child) =>
        child.nodeType === 3 ? child.nodeValue : child.textContent,
      )
      .join("");
  }

  set textContent(value) {
    this.children = [];
    if (value) this.appendChild(new MockText(String(value)));
  }

  appendChild(child) {
    child.parentNode = this;
    child.parentElement = child.nodeType === 1 ? this : this;
    this.children.push(child);
    return child;
  }

  append(...children) {
    children.forEach((child) => this.appendChild(child));
  }

  replaceWith(replacement) {
    const siblings = this.parentNode?.children;
    const index = siblings?.indexOf(this) ?? -1;
    if (index < 0 || !siblings) return;
    replacement.parentNode = this.parentNode;
    replacement.parentElement = this.parentElement;
    siblings.splice(index, 1, replacement);
    this.parentNode = null;
    this.parentElement = null;
  }

  closest(selector) {
    const selectors = selector.split(",").map((item) => item.trim());
    let current = this;
    while (current) {
      if (
        current.nodeType === 1 &&
        selectors.some((item) => current.matches(item))
      )
        return current;
      current = current.parentElement;
    }
    return null;
  }

  matches(selector) {
    if (selector.startsWith("#")) return this.id === selector.slice(1);
    if (
      [
        "script",
        "style",
        "noscript",
        "input",
        "textarea",
        "select",
        "a",
      ].includes(selector)
    )
      return this.tagName.toLowerCase() === selector;
    if (selector === ".a11y-bionic-word")
      return this.className.split(/\s+/).includes("a11y-bionic-word");
    if (selector === '[aria-hidden="true"]')
      return this.attributes.get("aria-hidden") === "true";
    if (selector === "[contenteditable]")
      return this.attributes.has("contenteditable");
    if (selector === 'a[href^="mailto:"]')
      return (
        this.tagName === "A" &&
        this.attributes.get("href")?.toLowerCase().startsWith("mailto:")
      );
    if (selector === '[id^="cloak"]')
      return this.id.toLowerCase().startsWith("cloak");
    if (selector === '[class*="cloak"]')
      return this.className.toLowerCase().includes("cloak");
    if (selector === "[data-email-cloak]")
      return this.attributes.has("data-email-cloak");
    return false;
  }
}

function withDom(run) {
  const originals = new Map();
  const globals = {
    document: {
      createTreeWalker(root, _whatToShow, filter) {
        const texts = [];
        const visit = (node) => {
          if (node.nodeType === 3) {
            if (filter.acceptNode(node) === 1) texts.push(node);
            return;
          }
          node.children?.forEach(visit);
        };
        visit(root);
        let index = 0;
        return {
          currentNode: null,
          nextNode() {
            if (index >= texts.length) return false;
            this.currentNode = texts[index++];
            return true;
          },
        };
      },
      createElement: (tag) => new MockElement(tag),
      createTextNode: (text) => new MockText(text),
    },
    NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 },
    Element: MockElement,
    Text: MockText,
  };
  Object.entries(globals).forEach(([key, value]) => {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, value });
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

test("Bionic Reading skips form controls, email links, cloaking and the widget", () => {
  withDom(() => {
    const root = new MockElement("main");
    const normal = root.appendChild(new MockElement("p"));
    normal.appendChild(new MockText("Readable words"));
    const excluded = [
      "script",
      "style",
      "noscript",
      "input",
      "textarea",
      "select",
      "contenteditable",
      "email",
      "cloak-id",
      "cloak-class",
      "cloak-data",
      "widget",
    ];
    const ignored = excluded.map((kind) => {
      let element;
      if (kind === "contenteditable")
        element = new MockElement("div", { contenteditable: "true" });
      else if (kind === "email")
        element = new MockElement("a", { href: "mailto:team@example.test" });
      else if (kind === "cloak-id")
        element = new MockElement("span", { id: "cloak123" });
      else if (kind === "cloak-class")
        element = new MockElement("span", { class: "email-cloak" });
      else if (kind === "cloak-data")
        element = new MockElement("span", { "data-email-cloak": "" });
      else if (kind === "widget")
        element = new MockElement("div", { id: "a11y-widget-root" });
      else element = new MockElement(kind);
      element.appendChild(new MockText(`Keep ${kind} text`));
      root.appendChild(element);
      return element;
    });

    const bionic = createBionicReading();
    bionic.apply(root);

    assert.equal(normal.children[0].className, "a11y-bionic-word");
    ignored.forEach((element) => {
      assert.equal(
        element.children[0].nodeType,
        3,
        `${element.tagName} should be untouched`,
      );
    });
  });
});

test("restore reinstates original text nodes and content without wrappers", () => {
  withDom(() => {
    const root = new MockElement("article");
    const paragraph = root.appendChild(new MockElement("p"));
    const original = paragraph.appendChild(
      new MockText("A full original sentence."),
    );
    const bionic = createBionicReading();

    bionic.apply(root);
    assert.notEqual(paragraph.children[0], original);
    assert.equal(paragraph.textContent, "A full original sentence.");

    bionic.restore();
    assert.equal(paragraph.children[0], original);
    assert.equal(paragraph.textContent, "A full original sentence.");
  });
});
