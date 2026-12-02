import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";

const tag = process.env.RELEASE_TAG;
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
const repo = process.env.GITHUB_REPOSITORY;
const runnerTemp = process.env.RUNNER_TEMP;

if (!tag || !apiKey || !repo || !runnerTemp) {
  throw new Error(
    "RELEASE_TAG, GEMINI_API_KEY, GITHUB_REPOSITORY and RUNNER_TEMP are required.",
  );
}

function run(command, args) {
  return execFileSync(command, args, {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  }).trim();
}
const git = (...args) => run("git", args);
const gh = (...args) => run("gh", args);

function replaceMarkedBlock(existing, start, end, block) {
  const startIndex = existing.indexOf(start);
  if (startIndex === -1) return `${existing.trim()}\n\n${block}`.trim();
  const endIndex = existing.indexOf(end, startIndex);
  if (endIndex === -1)
    throw new Error(`Found ${start} without matching ${end}.`);
  const afterEnd = endIndex + end.length;
  return `${existing.slice(0, startIndex)}${block}${existing.slice(afterEnd)}`.trim();
}

git("fetch", "--force", "--tags", "origin");
const tags = git("tag", "--sort=-version:refname").split("\n").filter(Boolean);
const currentIndex = tags.indexOf(tag);
if (currentIndex === -1)
  throw new Error(`Release tag ${tag} was not found after fetching tags.`);
const previousTag = tags[currentIndex + 1] || null;

const commitLines = git(
  "log",
  "--no-merges",
  "--format=%H%x09%s",
  previousTag ? `${previousTag}..${tag}` : tag,
);
const commits = commitLines
  ? commitLines
      .split("\n")
      .map((line) => {
        const [sha, ...subjectParts] = line.split("\t");
        const shortSha = sha.slice(0, 7);
        const subject = subjectParts.join("\\t");
        return `- [${shortSha}](https://github.com/${repo}/commit/${sha}) — ${subject}`;
      })
      .join("\n")
  : "";
const diff = previousTag
  ? git(
      "diff",
      "--no-ext-diff",
      "--unified=2",
      previousTag,
      tag,
      "--",
      ":!package-lock.json",
      ":!*.lock",
    )
  : git(
      "show",
      "--format=",
      "--root",
      "--no-ext-diff",
      "--unified=2",
      tag,
      "--",
      ":!package-lock.json",
      ":!*.lock",
    );

const source = [
  `Release tag: ${tag}`,
  `Previous release: ${previousTag || "Initial release"}`,
  "",
  "Commits:",
  commits || "(No non-merge commits found.)",
  "",
  "Diff (may be truncated):",
  diff.slice(0, 65000) || "(No diff available.)",
].join("\n");

const prompt = `You write concise, user-facing release notes for Accessibility Widget by Projekt Ansichtssache.
Analyze only the supplied commits and diff. Do not invent features, fixes, compatibility claims, or user benefits.
Ignore purely internal changes unless they materially affect contributors or maintainers.
Group related changes and use these Markdown headings when applicable: Added, Improved, Fixed, Removed, Technical.
Write exclusively in professional, concise English. Do not use emojis, emoticons, decorative symbols, slang, hype, or marketing fluff. Use clear, specific Markdown bullet points. For every change you describe, include a Markdown link to its supporting commit using the commit URL supplied in the Commits section; use the short commit hash as the link text. Do not invent or alter commit URLs. Do not mention AI or the analysis process.
If the changes are only internal and no user-facing change is evident, say so plainly.
Return only the Markdown release notes, without a top-level release title.

SOURCE:
${source}`;

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You produce accurate software release notes. Never infer changes that are not supported by the input.",
        },
        { role: "user", content: prompt },
      ],
    }),
  },
);
if (!response.ok) {
  throw new Error(
    `Gemini API error (${response.status}): ${await response.text()}`,
  );
}
const payload = await response.json();
const notes = payload.choices?.[0]?.message?.content?.trim();
if (!notes) throw new Error("The Gemini API returned an empty changelog.");

const date = new Date().toISOString().slice(0, 10);
const version = tag.replace(/^v/, "");
const section = `## [${version}] - ${date}\n\n${notes}`;
const start = `<!-- ai-changelog:${tag}:start -->`;
const end = `<!-- ai-changelog:${tag}:end -->`;
const block = `${start}\n${section}\n${end}`;

let changelog = "";
try {
  changelog = await readFile("CHANGELOG.md", "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!changelog) {
  changelog =
    "# Changelog\n\nAll notable changes to this project are documented here.";
}
changelog = replaceMarkedBlock(changelog, start, end, block);
await writeFile("CHANGELOG.md", changelog.trimEnd() + "\n");

const releaseBody = gh(
  "release",
  "view",
  tag,
  "--repo",
  repo,
  "--json",
  "body",
  "--jq",
  '.body // ""',
);
const updatedBody = replaceMarkedBlock(releaseBody, start, end, block);
await writeFile(`${runnerTemp}/release-notes.md`, updatedBody + "\n");
gh(
  "release",
  "edit",
  tag,
  "--repo",
  repo,
  "--notes-file",
  `${runnerTemp}/release-notes.md`,
);

git("config", "user.name", "github-actions[bot]");
git(
  "config",
  "user.email",
  "41898282+github-actions[bot]@users.noreply.github.com",
);
git("add", "CHANGELOG.md");
try {
  git("diff", "--cached", "--quiet");
  console.log(
    "CHANGELOG.md already contains this release entry; no commit needed.",
  );
} catch {
  git("commit", "-m", `docs: update changelog for ${tag}`);
  git("push", "origin", "HEAD:main");
}

console.log(`Generated release notes and updated CHANGELOG.md for ${tag}.`);
