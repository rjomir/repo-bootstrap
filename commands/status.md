---
description: Show what each bootstrap agent is doing right now — current step, last action, time since it last did anything.
---

# Bootstrap status

1. Read `~/.claude/repo-bootstrap/active.json`. If it does not exist, say "No bootstrap run is active" and stop. It holds `repo`, `log` and `worktrees` (agent name → worktree path).
2. Read the last ~400 lines of the file at `log`.
3. For each agent that appears in the log or in `worktrees`, work out:
   - **step** — its latest milestone line (lines with `▶`), e.g. `[3/5] writing webhook tests`
   - **last action** — its latest `·` line, and how many minutes ago (compare its HH:MM with now)
   - **commits** — `git -C <worktree> rev-list --count <base>..HEAD` where base is `run.base` if present
   - **state** — `done` if it has a `■ stopped` line after its last activity, `quiet` if nothing for 10+ minutes, otherwise `working`
4. Answer with one table, one row per agent: agent · state · step · last action (ago) · commits. Then one line on the orchestrator's phase if the log shows it.

Keep it short. Do not read agent transcripts; the log is the source.
