// SessionStart: when a run is active for this folder, tell Claude where it
// stands so a resumed or new session continues instead of starting over.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inside, loadRun, readStdin } from "./lib.mjs";

try {
  const run = loadRun();
  const input = readStdin();
  const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const here = [run?.repo, ...Object.values(run?.worktrees ?? {})].some((dir) => inside(dir, cwd));
  if (run?.repo && here) {
    let approval = "";
    try {
      approval = execFileSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "approve.mjs"), "verify"], { encoding: "utf8" }).trim();
    } catch (e) {
      approval = String(e.stdout ?? "").trim();
    }
    console.log(
      [
        `A repo-bootstrap run is active for ${run.repo} (phase: ${run.phase ?? "unknown"}).`,
        approval && `Decisions: ${approval}`,
        `Progress log: ${run.log}. The user can see a summary with /repo-bootstrap:status.`,
        "To continue, follow commands/run.md of the repo-bootstrap plugin (/repo-bootstrap:run) from that phase; do not restart the interview. Never record approvals yourself and never push while the run is active.",
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
} catch {
  // a broken marker must not break session start
}
process.exit(0);
