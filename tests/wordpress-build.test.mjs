import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pluginSlug = "accessibility-widget-projekt-ansichtssache";
const packageDir = path.join(root, "dist", "wordpress", pluginSlug);
const zipPath = path.join(
  root,
  "dist",
  "wordpress",
  `${pluginSlug}-wordpress.zip`,
);

test("WordPress package includes option 3 bundle, local fonts, and notices", async () => {
  const zip = await readFile(zipPath);
  const names = [];
  let offset = 0;
  while (offset + 30 < zip.length && zip.readUInt32LE(offset) === 0x04034b50) {
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const compressedLength = zip.readUInt32LE(offset + 18);
    names.push(zip.toString("utf8", offset + 30, offset + 30 + nameLength));
    offset += 30 + nameLength + extraLength + compressedLength;
  }
  assert.ok(
    names.includes(
      `${pluginSlug}/assets/self-hosted/accessibility-widget.min.js`,
    ),
  );
  assert.ok(
    names.includes(`${pluginSlug}/assets/self-hosted/THIRD-PARTY-NOTICES.txt`),
  );
  assert.equal(names.filter((name) => name.endsWith(".woff2")).length, 9);
  assert.ok(
    names.every(
      (name) => !name.includes("node_modules") && !name.includes(".git"),
    ),
  );
});

test("packaged runtime bundle has no external font or script URL", async () => {
  const runtime = await readFile(
    path.join(
      packageDir,
      "assets",
      "self-hosted",
      "accessibility-widget.min.js",
    ),
    "utf8",
  );
  assert.doesNotMatch(
    runtime,
    /https?:\/\/[^"'\s)]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com|github\.com)/i,
  );
  assert.doesNotMatch(
    runtime,
    /https?:\/\/(?:cdnjs\.cloudflare\.com|unpkg\.com|jsdelivr\.net)/i,
  );
  assert.match(runtime, /new URL\(/);
});

test("WordPress package metadata matches Plugin Check requirements", async () => {
  const readme = await readFile(path.join(packageDir, "readme.txt"), "utf8");
  const pluginHeader = await readFile(
    path.join(packageDir, "accessibility-widget.php"),
    "utf8",
  );
  assert.match(readme, /^Tested up to: 7\.1$/m);
  assert.match(
    pluginHeader,
    /^ \* Text Domain: accessibility-widget-projekt-ansichtssache$/m,
  );
  assert.doesNotMatch(pluginHeader, /Domain Path:|load_plugin_textdomain\s*\(/);
});
