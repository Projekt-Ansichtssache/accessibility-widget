import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundled = await build({
  entryPoints: [path.join(root, "src", "core", "storage.ts")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  write: false,
  logLevel: "silent",
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
const { readStoredState, writeStoredState } = await import(moduleUrl);

const state = { profile: null, readingProgress: true };
function withStorage(storage, run) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  try {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: storage,
    });
    run();
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}

test("read returns parsed stored JSON and treats missing or invalid data as absent", () => {
  withStorage({ getItem: () => JSON.stringify(state) }, () => {
    assert.deepEqual(readStoredState(), state);
  });
  withStorage({ getItem: () => null }, () => {
    assert.equal(readStoredState(), null);
  });
  withStorage({ getItem: () => "{" }, () => {
    assert.equal(readStoredState(), null);
  });
});

test("blocked localStorage reads fail closed without throwing", () => {
  withStorage(
    {
      getItem: () => {
        throw new Error("blocked");
      },
    },
    () => {
      assert.equal(readStoredState(), null);
    },
  );
});

test("writes report success and handle blocked or unserializable values", () => {
  let saved;
  withStorage(
    {
      setItem: (_key, value) => {
        saved = value;
      },
    },
    () => {
      assert.equal(writeStoredState(state), true);
      assert.deepEqual(JSON.parse(saved), state);
    },
  );
  withStorage(
    {
      setItem: () => {
        throw new Error("quota exceeded");
      },
    },
    () => {
      assert.equal(writeStoredState(state), false);
    },
  );
  const circular = {};
  circular.self = circular;
  withStorage({ setItem() {} }, () => {
    assert.equal(writeStoredState(circular), false);
  });
});

test("a blocked localStorage property getter is caught on read and write", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  try {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("storage unavailable");
      },
    });
    assert.equal(readStoredState(), null);
    assert.equal(writeStoredState(state), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});
