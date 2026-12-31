#!/usr/bin/env node
// Keeps the README and the releases in step with the plugin.
//
//   node .github/scripts/docs-sync.mjs           rewrite the README's "What's new" block
//   node .github/scripts/docs-sync.mjs --check   fail when anything is behind (CI)
//   node .github/scripts/docs-sync.mjs notes X   print version X's changelog notes
//   node .github/scripts/docs-sync.mjs version   print the plugin's version
//
// Plain Node, no dependencies.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");

const START = "<!-- whats-new:start -->";
const END = "<!-- whats-new:end -->";
/** How many versions the README shows. */
const SHOWN = 3;

const version = JSON.parse(read(".claude-plugin/plugin.json")).version;

/** The changelog's versions, newest first: { version, date, notes }. */
function changelog() {
  const text = read("CHANGELOG.md");
  const parts = text.split(/^## /m).slice(1);
  return parts.map((part) => {
    const [heading, ...rest] = part.split("\n");
    const [v, date = ""] = heading.split(/\s+—\s+/);
    return { version: v.trim(), date: date.trim(), notes: rest.join("\n").trim() };
  });
}

function whatsNew(entries) {
  const lines = entries
    .slice(0, SHOWN)
    .map((e) => `**${e.version}** (${e.date})\n\n${e.notes}`);
  return [
    START,
    "<!-- Built from CHANGELOG.md by .github/scripts/docs-sync.mjs; edit the changelog, not this block. -->",
    "",
    ...lines.flatMap((l) => [l, ""]),
    "All versions: [CHANGELOG.md](CHANGELOG.md) · [Releases](https://github.com/rjomir/repo-bootstrap/releases)",
    END,
  ].join("\n");
}

function readmeWithBlock(readme, entries) {
  const from = readme.indexOf(START);
  const to = readme.indexOf(END);
  if (from < 0 || to < from) throw new Error(`README.md has no ${START} … ${END} block`);
  return readme.slice(0, from) + whatsNew(entries) + readme.slice(to + END.length);
}

/** Names the README must mention: every agent and every command. */
function mustMention() {
  const names = (dir) =>
    readdirSync(join(root, dir))
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.replace(/\.md$/, ""));
  return [
    ...names("agents").map((n) => ({ what: `agent ${n}`, text: `**${n}**` })),
    ...names("commands").map((n) => ({ what: `command ${n}`, text: `/repo-bootstrap:${n}` })),
  ];
}

const [mode, arg] = process.argv.slice(2);
const entries = changelog();

if (mode === "version") {
  console.log(version);
} else if (mode === "notes") {
  const entry = entries.find((e) => e.version === arg);
  if (!entry) {
    console.error(`CHANGELOG.md has no entry for ${arg}`);
    process.exit(1);
  }
  console.log(entry.notes);
} else if (mode === "--check") {
  const problems = [];
  if (entries[0]?.version !== version) {
    problems.push(
      `CHANGELOG.md's newest entry is ${entries[0]?.version ?? "missing"}, plugin.json says ${version}: add a "## ${version} — <date>" entry`,
    );
  }
  const readme = read("README.md");
  try {
    if (readmeWithBlock(readme, entries) !== readme) {
      problems.push(`README.md's "What's new" block is stale: run node .github/scripts/docs-sync.mjs`);
    }
  } catch (e) {
    problems.push(e.message);
  }
  for (const { what, text } of mustMention()) {
    if (!readme.includes(text)) problems.push(`README.md doesn't mention the ${what} (${text})`);
  }
  if (problems.length) {
    console.error(problems.map((p) => `- ${p}`).join("\n"));
    process.exit(1);
  }
  console.log(`README and CHANGELOG are up to date with ${version}.`);
} else if (!mode) {
  const readme = read("README.md");
  const next = readmeWithBlock(readme, entries);
  if (next !== readme) writeFileSync(join(root, "README.md"), next);
  console.log(next !== readme ? "README.md updated." : "README.md already up to date.");
} else {
  console.error(`Unknown mode: ${mode}`);
  process.exit(2);
}
