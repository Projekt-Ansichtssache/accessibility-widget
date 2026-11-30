import { copyFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { createExtensionArchives } from "./package-extension.mjs";

/** Refresh the source vendor bundle and build both installable extension archives. */
export async function syncExtension(root, version = undefined) {
  const extensionDir = path.join(root, "extension");
  const vendorDir = path.join(extensionDir, "vendor");
  const distDir = path.join(root, "dist");

  await mkdir(vendorDir, { recursive: true });
  await copyFile(
    path.join(distDir, "accessibility-widget.js"),
    path.join(vendorDir, "accessibility-widget.js"),
  );
  await rm(path.join(distDir, "extension"), { recursive: true, force: true });
  await createExtensionArchives(root, version);
}
