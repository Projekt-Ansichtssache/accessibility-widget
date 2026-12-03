import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createBuildOptions } from "./build-options.mjs";
import { syncExtension } from "./scripts/sync-extension.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, "dist");
const selfHostedDir = path.join(distDir, "self-hosted");

await mkdir(distDir, { recursive: true });
await rm(selfHostedDir, { recursive: true, force: true });
await mkdir(selfHostedDir, { recursive: true });

await Promise.all([
  build(createBuildOptions(root, { minify: false })),
  build(createBuildOptions(root, { minify: true })),
  build(createBuildOptions(root, { minify: true, fontMode: "self-hosted" })),
  build(createBuildOptions(root, { minify: true, fontMode: "embedded" })),
]);

const fontLicenseFiles = [
  ["Atkinson Hyperlegible", "atkinson"],
  ["Lexend", "lexend"],
  ["OpenDyslexic", "opendyslexic"],
];
const fontNotices = (
  await Promise.all(
    fontLicenseFiles.map(async ([font, directory]) => {
      const licensePath = path.join(
        root,
        "src",
        "assets",
        "fonts",
        directory,
        "OFL.txt",
      );
      return `${font}\n${await readFile(licensePath, "utf8")}`;
    }),
  )
).join("\n");
const embeddedNotices = `\n/*! Third-party font licenses:\n${fontNotices
  .split("\n")
  .map((line) => ` * ${line.replaceAll("*/", "* /")}`)
  .join("\n")}\n */\n`;

await Promise.all([
  writeFile(path.join(distDir, "THIRD-PARTY-NOTICES.txt"), fontNotices),
  writeFile(path.join(selfHostedDir, "THIRD-PARTY-NOTICES.txt"), fontNotices),
  appendFile(
    path.join(distDir, "accessibility-widget.embedded-fonts.min.js"),
    embeddedNotices,
  ),
]);

await syncExtension(root, process.env.EXTENSION_VERSION || undefined);

console.log(
  "Build complete: widget bundles and Chrome/Firefox extension ZIPs in dist/",
);
