// Appends one line per tool call to the active bootstrap run's progress log.
// Does nothing unless a run is active (marker file written by the orchestrator),
// and never fails the tool call: every error is swallowed.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative } from "node:path";

const MARKER = join(homedir(), ".claude", "repo-bootstrap", "active.json");

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function oneLine(text, max = 100) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function agentName(input, run) {
  if (input.agent_type) return String(input.agent_type).replace(/^repo-bootstrap:/, "");
  const cwd = input.cwd ? String(input.cwd) : "";
  for (const [name, dir] of Object.entries(run.worktrees ?? {})) {
    if (cwd && cwd.toLowerCase().startsWith(String(dir).toLowerCase())) return name;
  }
  return input.agent_id ? "agent" : "orchestrator";
}

function describe(input, run) {
  const tool = input.tool_name ?? "";
  const ti = input.tool_input ?? {};
  if (tool === "Bash" || tool === "PowerShell") {
    return `run   ${oneLine(ti.description || ti.command)}`;
  }
  if (tool === "Edit" || tool === "Write") {
    const file = String(ti.file_path ?? "");
    const root = run.repo ? String(run.repo) : "";
    let shown = file;
    for (const dir of [root, ...Object.values(run.worktrees ?? {})]) {
      if (dir && file.toLowerCase().startsWith(String(dir).toLowerCase())) {
        shown = relative(String(dir), file);
        break;
      }
    }
    return `${tool === "Write" ? "write" : "edit "} ${shown.replace(/\\/g, "/")}`;
  }
  return oneLine(tool);
}

try {
  if (existsSync(MARKER)) {
    const run = JSON.parse(readFileSync(MARKER, "utf8"));
    const input = readStdin();
    if (run.log && (process.argv[2] === "stop" || input.tool_name)) {
      const time = new Date().toTimeString().slice(0, 5);
      const who = agentName(input, run).padEnd(12);
      const what =
        process.argv[2] === "stop" ? "■ stopped" : `· ${describe(input, run)}`;
      appendFileSync(run.log, `${time} ${who} ${what}\n`);
    }
  }
} catch {
  // progress logging must never break the run
}
process.exit(0);
