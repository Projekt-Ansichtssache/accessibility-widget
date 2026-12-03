import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const changelogPath = new URL("../CHANGELOG.md", import.meta.url);
const docsChangelogPath = new URL(
  "../docs/src/content/docs/changelog.md",
  import.meta.url,
);
const changelog = readFileSync(fileURLToPath(changelogPath), "utf8");
const [, title, content] = changelog.match(/^#\s+(.+)\r?\n+([\s\S]*)$/) ?? [];

if (!title) {
  throw new Error("CHANGELOG.md must start with a level-one heading.");
}

writeFileSync(
  fileURLToPath(docsChangelogPath),
  `---\ntitle: "${title}"\n---\n\n${content}`,
);
