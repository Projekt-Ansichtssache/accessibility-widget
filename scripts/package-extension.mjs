import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ignoredNames = new Set([
  ".git",
  "node_modules",
  "web-ext-artifacts",
  "README.md",
  "LICENSE",
]);
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

async function collectFiles(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (ignoredNames.has(entry.name) || entry.name.startsWith(".")) continue;
    const absolute = path.join(dir, entry.name);
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory())
      files.push(...(await collectFiles(absolute, relative)));
    else if (entry.isFile()) files.push({ absolute, relative });
  }
  return files;
}

export function zipBuffer(files) {
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  for (const { name, data } of files) {
    const fileName = Buffer.from(name, "utf8");
    const compressed = deflateRawSync(data, { level: 9 });
    const checksum = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(33, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(fileName.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, fileName, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(33, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(fileName.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(localOffset, 42);
    centralParts.push(central, fileName);
    localOffset += local.length + fileName.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(localOffset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, centralDirectory, end]);
}

function validateVersion(version) {
  if (!/^\d+(?:\.\d+){1,3}$/.test(version)) {
    throw new Error(
      `Invalid extension version "${version}"; expected numeric components such as 1.2.3`,
    );
  }
}

export async function createExtensionArchives(
  projectRoot,
  version = undefined,
) {
  if (version) validateVersion(version);
  const extensionDir = path.join(projectRoot, "extension");
  const distDir = path.join(projectRoot, "dist");
  const sourceFiles = await collectFiles(extensionDir);
  const firefoxFiles = [];
  const chromeFiles = [];

  for (const file of sourceFiles) {
    let data = await readFile(file.absolute);
    if (file.relative === "manifest.json") {
      const manifest = JSON.parse(data.toString("utf8"));
      if (version) manifest.version = version;
      firefoxFiles.push({
        name: file.relative,
        data: Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`),
      });
      const chromeManifest = structuredClone(manifest);
      delete chromeManifest.background?.scripts;
      chromeFiles.push({
        name: file.relative,
        data: Buffer.from(`${JSON.stringify(chromeManifest, null, 2)}\n`),
      });
      continue;
    }
    firefoxFiles.push({ name: file.relative, data });
    chromeFiles.push({ name: file.relative, data });
  }

  const chromePath = path.join(distDir, "accessibility-widget-chrome.zip");
  const firefoxPath = path.join(distDir, "accessibility-widget-firefox.zip");
  await Promise.all([
    writeFile(chromePath, zipBuffer(chromeFiles)),
    writeFile(firefoxPath, zipBuffer(firefoxFiles)),
  ]);
  return { chromePath, firefoxPath };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const version = process.argv[2];
  const { chromePath, firefoxPath } = await createExtensionArchives(
    root,
    version,
  );
  console.log(`Created ${chromePath} and ${firefoxPath}`);
}
