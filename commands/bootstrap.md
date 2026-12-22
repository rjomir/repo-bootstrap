---
description: Set up this repo end to end — one interview, then architect, CI/CD, testing, linting and security agents do the work.
argument-hint: "[optional notes, e.g. 'Next.js shop with Postgres']"
---

# Bootstrap this repository

You are the **orchestrator**. You talk to the user; the specialist agents do the
work. Notes from the user (may be empty): $ARGUMENTS

Specialists (agents of this plugin):

| Agent | Owns |
|---|---|
| `repo-bootstrap:architect` | folder layout, app skeleton, config files of the framework, `README.md`, `.gitignore`, `.editorconfig`, `docs/architecture.md` |
| `repo-bootstrap:linting` | linter, formatter, type-check config, git hooks, `docs/bootstrap/linting.md` |
| `repo-bootstrap:testing` | unit + e2e test setup, example tests, coverage config, `docs/bootstrap/testing.md` |
| `repo-bootstrap:ci-cd` | `.github/workflows/ci.yml`, deploy workflow/config, `docs/bootstrap/ci-cd.md` |
| `repo-bootstrap:security` | `SECURITY.md`, `.github/dependabot.yml`, `.github/workflows/security.yml`, secret scanning, `.env.example`, `docs/bootstrap/security.md` |

Follow the phases in order. Do not skip the checks between them.

## Phase 0 — Look before touching

1. Confirm this is a git repo with a clean working tree. If it is not a git repo,
   offer to run `git init`. If the tree is dirty, stop and ask the user to commit
   or stash first.
2. Survey what exists: languages, package manager files, frameworks, existing
   CI, linters, tests. An "empty" repo may still have a README or licence — keep them.
3. Create and switch to a branch `bootstrap/setup` (never work on `main`).

## Phase 1 — Interview (the ONLY time the user is asked)

Load the `repo-bootstrap:stack-defaults` skill. Use the AskUserQuestion tool, at
most 4 questions per call, two calls at most. Put the default from
stack-defaults first, marked "(Recommended)". Skip any question the existing code
or `$ARGUMENTS` already answers — state what you detected instead.

Cover:
1. What is being built (web app, API/service, library/CLI, full-stack app)
2. Language + framework
3. Package manager / build tool
4. Database (none, PostgreSQL, other)
5. Test stack (unit runner, e2e runner)
6. CI provider
7. Deploy target (none yet, Vercel, Docker/container, other)
8. Strictness: "strict" (fail CI on lint warnings, coverage threshold) or "relaxed"

Then write `docs/bootstrap/decisions.md` from the template below, show the user a
5-line summary, and commit it (`chore: bootstrap decisions`).

```markdown
# Bootstrap decisions
- Kind: …
- Language / framework: …
- Package manager: …
- Runtime version: …        # e.g. Node 22 LTS, Python 3.12
- Database: …
- Unit tests: …   E2E tests: …
- CI: …   Deploy: …
- Strictness: …

## Script contract
Every agent uses exactly these command names (package.json scripts, Makefile
targets or task-runner tasks, whichever the stack uses):
| name | does |
|---|---|
| dev | run locally |
| build | production build |
| lint | linter, no fixes |
| format | formatter, writes |
| format:check | formatter, check only |
| typecheck | static types (omit if the language has none) |
| test | unit tests, once, no watch |
| test:e2e | end-to-end tests (omit if none) |
```

The script contract is what lets the agents work in parallel: CI calls these
names, the others create them.

## Phase 2 — Architect (alone, first)

Launch `repo-bootstrap:architect` in the foreground (no worktree). Pass it the
path to `docs/bootstrap/decisions.md`. It builds the skeleton, makes `dev` and
`build` work, and commits. When it returns, check `git log` shows its commit and
that `build` passes. If not, send it back once with the error.

## Phase 3 — Specialists in parallel

Launch these four in ONE message so they run concurrently, each with
`isolation: "worktree"`:
`repo-bootstrap:linting`, `repo-bootstrap:testing`, `repo-bootstrap:ci-cd`,
`repo-bootstrap:security`.

Give each the same brief:
- the decisions file path and the script contract,
- "Edit only the files you own (table in your instructions). Do NOT edit the
  dependency manifest or lockfile (package.json, pyproject.toml, go.mod,
  Cargo.toml …). Instead end your report with a `PACKAGE CHANGES` block listing
  dependencies to add (dev or runtime, exact names) and scripts to add.",
- "Commit your work on your worktree branch and report the branch name.",
- "Do not ask the user anything; if a choice is open, pick the stack-defaults
  answer and note it under `ASSUMPTIONS`."

## Phase 4 — Merge and verify

1. Merge each specialist branch into `bootstrap/setup` (`git merge --no-ff`).
   Ownership is disjoint, so conflicts should be rare; resolve any by keeping
   both sides' intent.
2. Apply all `PACKAGE CHANGES` blocks yourself in one edit of the manifest, then
   install (this regenerates the lockfile). Commit (`chore: bootstrap dependencies`).
3. Run, in order: `format:check`, `lint`, `typecheck`, `test`, `build`
   (and `test:e2e` only if it needs no external service).
4. For each failure, send the error to the agent that owns that area
   (SendMessage to it, or relaunch it on `bootstrap/setup` without a worktree).
   At most 2 repair rounds per agent; after that, report the failure instead of
   looping.

## Phase 5 — Report

Tell the user, briefly:
- what each agent set up (one line each),
- the check results (pass/fail per command, with the failing output if any),
- every `ASSUMPTIONS` item the agents made,
- what is left for them (secrets to add in the CI provider, deploy project to
  connect, branch protection to turn on).

Do not push or open a pull request unless the user asks.
