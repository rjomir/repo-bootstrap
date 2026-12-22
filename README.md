# repo-bootstrap

A Claude Code plugin that turns a bare repo into a working project. You answer
one short interview, then specialist agents set it up, several at once:

| Agent | Sets up |
|---|---|
| **architect** (runs first) | folder layout, framework skeleton, `dev`/`build`, README, `docs/architecture.md` |
| **linting** | linter, formatter, type checking, git hooks |
| **testing** | unit + e2e runners, example tests, coverage |
| **ci-cd** | CI pipeline, deploy config |
| **security** | Dependabot, audit, secret scanning, static analysis, `.env.example`, `SECURITY.md`, findings |

## Install

In Claude Code, in any project:

```
/plugin marketplace add rjomir/repo-bootstrap
/plugin install repo-bootstrap@repo-bootstrap
```

(For a private repo, your git credentials must be able to clone it.)

## Use

In the repo you want set up (clean git tree):

```
/repo-bootstrap:bootstrap
/repo-bootstrap:bootstrap Next.js shop with Postgres, deploy to Vercel
```

What happens:

1. **Survey** — reads what the repo already has and works on a new branch
   `bootstrap/setup`.
2. **Interview** — asks the stack questions once (framework, package manager,
   database, tests, CI, deploy, strictness), recommending defaults from
   `skills/stack-defaults`. Writes `docs/bootstrap/decisions.md`, including a
   **script contract** (`dev`, `build`, `lint`, `format`, `format:check`,
   `typecheck`, `test`, `test:e2e`).
3. **Architect** builds the skeleton.
4. **Linting, testing, CI/CD and security run in parallel**, each in its own git
   worktree and owning its own files. None edits the dependency manifest; each
   returns the packages and scripts it needs.
5. **Merge and verify** — the orchestrator merges the branches, installs all
   packages once, runs every script, and sends failures back to the agent that
   owns them (max 2 rounds).
6. **Report** — what was set up, check results, assumptions made, and what you
   still need to do (secrets, deploy connection, branch protection).

Nothing is pushed unless you ask.

## Layout

```
.claude-plugin/   plugin.json, marketplace.json
commands/         bootstrap.md          — the orchestrator
agents/           one file per specialist (role, owned files, report format)
skills/           the know-how: stack-defaults, architecture, linting,
                  testing, ci-cd, security
```

The **skills** use the open Agent Skills format (`SKILL.md`), so the knowledge
can be reused by other agent tools that read it, such as OpenAI Codex. The
agents and the command are Claude Code specific.

## Customise

- Change the defaults in `skills/stack-defaults/SKILL.md`.
- Add a specialist: a new `agents/<name>.md` + `skills/<name>/SKILL.md`, an
  ownership row in `commands/bootstrap.md`, and add it to the Phase 3 launch.
- Bump `version` in `.claude-plugin/plugin.json` when you change anything, then
  `/plugin marketplace update repo-bootstrap` where it is installed.
