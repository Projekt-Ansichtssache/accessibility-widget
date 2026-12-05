import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { zipBuffer } from "./package-extension.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pluginSource = path.join(root, "integrations", "wordpress");
const outputRoot = path.join(root, "dist", "wordpress");
const pluginName = "accessibility-widget-projekt-ansichtssache";
const packageDir = path.join(outputRoot, pluginName);

if (!process.argv.includes("--skip-widget-build")) {
  execFileSync(process.execPath, [path.join(root, "build.mjs")], {
    cwd: root,
    stdio: "inherit",
  });
}
await rm(packageDir, { recursive: true, force: true });
await mkdir(path.join(packageDir, "assets", "self-hosted"), {
  recursive: true,
});
await cp(
  path.join(pluginSource, "includes"),
  path.join(packageDir, "includes"),
  { recursive: true },
);
await cp(
  path.join(root, "dist", "self-hosted"),
  path.join(packageDir, "assets", "self-hosted"),
  { recursive: true },
);

const version = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8"),
).version;
for (const filename of [
  "accessibility-widget.php",
  "readme.txt",
  "uninstall.php",
]) {
  let contents = await readFile(path.join(pluginSource, filename), "utf8");
  if (filename !== "uninstall.php") {
    contents = contents.replaceAll("2.0.0", version);
  }
  await writeFile(path.join(packageDir, filename), contents);
}
await cp(path.join(root, "LICENSE"), path.join(packageDir, "LICENSE"));
await cp(
  path.join(root, "LICENSE-CODE"),
  path.join(packageDir, "LICENSE-CODE"),
);

const files = [];
async function collect(directory, relative = "") {
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort(
    (a, b) => a.name.localeCompare(b.name),
  )) {
    const absolute = path.join(directory, entry.name);
    const name = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) await collect(absolute, name);
    else if (entry.isFile())
      files.push({
        name: `${pluginName}/${name}`,
        data: await readFile(absolute),
      });
  }
}
await collect(packageDir);
const archivePath = path.join(outputRoot, `${pluginName}-wordpress.zip`);
await mkdir(outputRoot, { recursive: true });
await rm(path.join(outputRoot, `${pluginName}.zip`), { force: true });
await writeFile(archivePath, zipBuffer(files));
console.log(`Created WordPress plugin ${archivePath}`);
