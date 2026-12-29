// Shared by the hooks and the approval script. Every reader tolerates a
// missing or broken file: no active run means the plugin stays out of the way.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

export const MARKER = join(homedir(), ".claude", "repo-bootstrap", "active.json");
export const SPECIALISTS = ["architect", "backend", "frontend", "testing", "linting", "ci-cd", "security"];

export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

export function loadRun() {
  return existsSync(MARKER) ? readJson(MARKER) : null;
}

export function sha256File(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

export function decisionsPath(run) {
  return join(run.repo, "docs", "bootstrap", "decisions.md");
}

export function approvalPath(run) {
  return join(run.repo, ".bootstrap", "approval.json");
}

// Paths are compared case-insensitively so the same rules hold on macOS and Windows.
export function inside(dir, file) {
  if (!dir || !file) return false;
  const rel = relative(resolve(String(dir)), resolve(String(file)));
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

export function toPosix(p) {
  return String(p).split(sep).join("/").replace(/\\/g, "/");
}

export function globToRegExp(glob) {
  let re = "";
  const g = toPosix(glob.trim()).replace(/^\.\//, "");
  for (let i = 0; i < g.length; i += 1) {
    const c = g[i];
    if (c === "*" && g[i + 1] === "*") {
      re += g[i + 2] === "/" ? "(?:.*/)?" : ".*";
      i += g[i + 2] === "/" ? 2 : 1;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`, "i");
}

// A list of globs where "!glob" entries carve exceptions out of the others.
export function matches(globs, rel) {
  const list = Array.isArray(globs) ? globs : [];
  const yes = list.filter((g) => !g.startsWith("!")).some((g) => globToRegExp(g).test(rel));
  const no = list.filter((g) => g.startsWith("!")).some((g) => globToRegExp(g.slice(1)).test(rel));
  return yes && !no;
}

export function agentFromInput(input) {
  const name = input.agent_type ? String(input.agent_type).replace(/^repo-bootstrap:/, "") : "";
  return SPECIALISTS.includes(name) || name === "reviewer" ? name : "";
}

// Which checkout a file lives in: a specialist's worktree, the main repo, or neither.
export function locate(run, file) {
  for (const [name, dir] of Object.entries(run.worktrees ?? {})) {
    if (inside(dir, file)) return { agent: name, root: String(dir) };
  }
  if (inside(run.repo, file)) return { agent: "", root: String(run.repo) };
  return null;
}
