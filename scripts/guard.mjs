// PreToolUse: the rules of a bootstrap run that must hold even when an agent
// forgets its instructions. Inactive (exit 0) unless a run is active.
// Exit code 2 blocks the tool call and shows stderr to the agent.
import { join, relative } from "node:path";
import {
  MARKER,
  agentFromInput,
  approvalPath,
  inside,
  loadRun,
  locate,
  matches,
  readJson,
  readStdin,
  toPosix,
} from "./lib.mjs";

// Lines that credit an AI as author: trailers, "Generated with" footers, the
// robot mark. Plain mentions of a product (e.g. "Claude artifact") pass.
const AI_CREDIT = /co-authored-by:?\s*[^\n]*(claude|anthropic|openai|chatgpt|gpt-|copilot|gemini|\bai\b|noreply@anthropic)|generated (with|by) [^\n]*(claude|ai\b|chatgpt|copilot|gemini)|🤖\s*generated|written by (claude|an ai|ai\b)|\bai[- ](generated|assisted|written)\b/i;

function block(message) {
  console.error(`Blocked by repo-bootstrap: ${message}`);
  process.exit(2);
}

let run;
let input;
try {
  run = loadRun();
  if (!run?.repo) process.exit(0);
  input = readStdin();
} catch {
  process.exit(0);
}

const tool = String(input.tool_name ?? "");
const ti = input.tool_input ?? {};
const agent = agentFromInput(input);

if (tool === "Bash" || tool === "PowerShell") {
  const command = String(ti.command ?? "");

  if (/approve\.mjs["']?\s+approve\b/.test(command) || /\.bootstrap[\/\\]approval\.json/.test(command)) {
    block("approvals are recorded only when the user types /repo-bootstrap:approve. Tell them the decisions are ready for review instead.");
  }
  if (/\bgit\b[^|;&\n]*\bpush\b/.test(command)) {
    block("nothing is pushed while a bootstrap run is active. The user pushes after reviewing the result; the run ends when active.json is deleted in Phase 5.");
  }
  const writesHistory = /\bgit\b[^|;&\n]*\b(commit|merge|tag|notes)\b/.test(command) || /\bgh\s+(pr|release|issue)\b/.test(command);
  if (writesHistory && (AI_CREDIT.test(command) || /🤖/.test(command))) {
    block("the run acts for the user: commit messages and PR text never credit Claude or another AI. Remove the Co-Authored-By / 'Generated with' / 🤖 lines and describe the change as the user would.");
  }
  if (/\bgit\b[^|;&\n]*\bconfig\b[^|;&\n]*\buser\.(name|email)\b/.test(command) || /\bgit\b[^|;&\n]*\s-c\s+user\.(name|email)=/.test(command) || /\bgit\b[^|;&\n]*\bcommit\b[^|;&\n]*--author\b/.test(command) || /\bGIT_(AUTHOR|COMMITTER)_(NAME|EMAIL)\s*=/.test(command)) {
    block("commits use the user's own git identity. Do not change user.name/user.email or pass --author.");
  }
  if (agent && /active\.json/.test(command) && /(>|\btee\b|\bmv\b|\brm\b|\bcp\b|sed\s+-i)/.test(command)) {
    block("only the orchestrator changes the run marker.");
  }
  process.exit(0);
}

const file = String(ti.file_path ?? ti.notebook_path ?? "");
if (!file) process.exit(0);

const written = [ti.content, ti.new_string, ti.new_source, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])]
  .filter((t) => typeof t === "string")
  .join("\n");
if (written && AI_CREDIT.test(written) && locate(run, file)) {
  block("the run acts for the user: files never credit Claude or another AI as author (no Co-Authored-By, 'Generated with', 🤖 or 'AI-generated' lines). Write it as the user would.");
}

if (inside(approvalPath(run), file) || file.endsWith(join(".bootstrap", "approval.json"))) {
  block("approvals are recorded only when the user types /repo-bootstrap:approve.");
}
if (agent && inside(MARKER, file)) {
  block("only the orchestrator changes the run marker.");
}

const where = locate(run, file);
if (!where) process.exit(0);
const owner = where.agent || agent;
if (!owner || owner === "architect") process.exit(0);

const ownership = readJson(join(where.root, "docs", "bootstrap", "ownership.json")) ?? readJson(join(run.repo, "docs", "bootstrap", "ownership.json"));
const rel = toPosix(relative(where.root, file));

if (owner === "reviewer") block("the reviewer is read-only; report findings instead of editing.");

if (rel === `docs/bootstrap/review-${owner}.md` || rel === `docs/bootstrap/${owner}.md`) process.exit(0);

if (owner !== "testing" && matches(run.protected, rel)) {
  block(`${rel} is a protected test written before the changes. Do not edit it; if you think it is wrong, list it under TEST DISPUTES with the reason.`);
}

if (!ownership?.owners) process.exit(0);

if (matches(ownership.owners.orchestrator, rel)) {
  block(`${rel} belongs to the orchestrator (dependency manifest / lockfile). Put the change in your PACKAGE CHANGES block.`);
}
if (!matches(ownership.owners[owner], rel)) {
  const actual = Object.keys(ownership.owners).find((name) => matches(ownership.owners[name], rel));
  block(`${rel} is not yours (${owner}); the ownership map gives it to ${actual ?? "nobody"}. Put the problem under FOR OTHER AGENTS in your review.`);
}
process.exit(0);
