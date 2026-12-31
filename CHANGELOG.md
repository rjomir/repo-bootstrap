# Changelog

Each version is the `version` in `.claude-plugin/plugin.json`. Pushing a new
version to `main` publishes a GitHub Release with that version's notes, and
the README's "What's new" block is built from the newest entries here.

## 0.9.1 — 2026-12-31

- README and releases stay current by themselves: a CI check fails when the
  README's "What's new" block, an agent, a command or this changelog falls
  behind, and every new version gets a tag and a GitHub Release.
- The agents table lists the read-only cleanup agent.

## 0.9.0 — 2026-12-31

- Acting for you: every run's commits, PR text, files and docs read as your
  own work. No AI author trailers, footers or robot marks, and no changes to
  `user.name`/`user.email` or `--author`. The guard enforces it for commit,
  merge, tag and `gh` commands and for files written in the repo.

## 0.8.0 — 2026-12-30

- `/repo-bootstrap:cleanup` and a read-only cleanup agent: find unused code,
  unreferenced files, one-off scripts, outdated docs, build leftovers, merged
  branches and old stashes; delete only what you approve.

## 0.7.0 — 2026-12-30

- Kind "Claude artifact": build, test and publish a claude.ai artifact instead
  of an app. Published privately; the slug is kept in
  `docs/bootstrap/artifact.json` so the next run updates the same artifact.

## 0.6.0 — 2026-12-30

- The main command is now `/repo-bootstrap:run` (was `/repo-bootstrap:bootstrap`).

## 0.5.0 — 2026-12-29

- Sign-off gate (`/repo-bootstrap:approve`), guard hooks, protected tests, an
  independent read-only reviewer, `/repo-bootstrap:check` and profiles.

## 0.4.0 — 2026-12-28

- Bootstrap from a Jira or ClickUp ticket: the ticket becomes the
  requirements, and the summary can be posted back as a comment.

## 0.3.0 — 2026-12-28

- Progress streaming: `.bootstrap/progress.log`, `/repo-bootstrap:status`,
  worktrees made by the orchestrator. Agents never push.

## 0.2.0 — 2026-12-22

- Existing-project mode, backend and frontend specialists, the ownership map.

## 0.1.0 — 2026-12-22

- First version: the orchestrator, five specialist agents and their skills.
