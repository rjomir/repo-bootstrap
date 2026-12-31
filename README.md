# repo-bootstrap

[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Frjomir%2Frepo-bootstrap%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version)](CHANGELOG.md)
[![Latest release](https://img.shields.io/github/v/release/rjomir/repo-bootstrap?label=release)](https://github.com/rjomir/repo-bootstrap/releases)

A Claude Code plugin that turns a bare repo into a working project, or reviews
and improves an existing one. You answer one short interview, then specialist
agents each take their part of the codebase, several at once:

| Agent | Area |
|---|---|
| **architect** (runs first) | structure, framework config, README, `docs/architecture.md`, and the **ownership map** that splits the repo between the others |
| **backend** | API routes, domain logic, data access, schema + migrations, auth, integrations |
| **frontend** | pages, components, styling, forms, i18n, accessibility, client performance |
| **testing** | unit/integration/e2e setup and tests for the critical paths |
| **linting** | linter, formatter, type checking, git hooks |
| **ci-cd** | CI pipeline, deploy config, Dockerfile/compose |
| **security** | Dependabot, audit, secret scanning, static analysis, `.env.example`, `SECURITY.md`, whole-repo security review |
| **reviewer** (runs last, read-only) | independent correctness and security review of the merged diff |
| **cleanup** (on its own, read-only) | finds what a repo no longer needs, for `/repo-bootstrap:cleanup` |

Two modes, picked automatically:

- **new** — an empty repo: the agents build it.
- **existing** — real code: each agent reviews its area, writes
  `docs/bootstrap/review-<agent>.md`, then acts at the depth you choose
  (review only / review + safe fixes / refactor). Existing tools are kept unless
  you allow replacing them.

## What's new

<!-- whats-new:start -->
<!-- Built from CHANGELOG.md by .github/scripts/docs-sync.mjs; edit the changelog, not this block. -->

**0.9.1** (2026-12-31)

- README and releases stay current by themselves: a CI check fails when the
  README's "What's new" block, an agent, a command or this changelog falls
  behind, and every new version gets a tag and a GitHub Release.
- The agents table lists the read-only cleanup agent.

**0.9.0** (2026-12-31)

- Acting for you: every run's commits, PR text, files and docs read as your
  own work. No AI author trailers, footers or robot marks, and no changes to
  `user.name`/`user.email` or `--author`. The guard enforces it for commit,
  merge, tag and `gh` commands and for files written in the repo.

**0.8.0** (2026-12-30)

- `/repo-bootstrap:cleanup` and a read-only cleanup agent: find unused code,
  unreferenced files, one-off scripts, outdated docs, build leftovers, merged
  branches and old stashes; delete only what you approve.

All versions: [CHANGELOG.md](CHANGELOG.md) · [Releases](https://github.com/rjomir/repo-bootstrap/releases)
<!-- whats-new:end -->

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
/repo-bootstrap:run
/repo-bootstrap:run Next.js shop with Postgres, deploy to Vercel
/repo-bootstrap:run PROJ-123
/repo-bootstrap:run https://app.clickup.com/t/86abc123
```

Before 0.6.0 the main command was `/repo-bootstrap:bootstrap`.

### A Claude artifact instead of an app

If the notes or the ticket ask for a Claude artifact (a page, dashboard, tool
or form to open and share on claude.ai), the run builds that instead of a
deployable app:

```
/repo-bootstrap:run a Claude artifact: weekly sales dashboard from a CSV upload
```

- The interview asks what the page does, where its data comes from, who opens
  it, and whether to update an existing artifact.
- The page lives in `artifact/` in the repo; frontend builds it, testing checks
  it in a browser, security and the reviewer check it. No backend, CI or deploy.
- After the checks and your sign-off, it is published through the Claude
  artifacts connector, **private to you**, and the link goes in the summary.
  `docs/bootstrap/artifact.json` remembers it, so the next run updates the same
  artifact.
- Sharing it, with your team or publicly, stays your choice in claude.ai.

Needs the Claude artifacts connector in Claude Code (signed in with your
Claude account); without it the page is built and tested, and you publish it
later.

### From a Jira or ClickUp ticket

Give a Jira key or link, or a ClickUp task link, and the orchestrator reads
the ticket (description, acceptance criteria, checklists, comments,
sub-tickets) and fills in the decisions from it. The interview then asks only
what the ticket leaves open. At the end it offers to post the summary back to
the ticket as a comment, and posts only if you say yes.

It needs the tracker's MCP server, connected once:

| Tracker | Command | Then |
|---|---|---|
| Jira (Atlassian) | `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp` | `/mcp`, sign in with OAuth, pick the site |
| ClickUp | `claude mcp add --transport http clickup https://mcp.clickup.com/mcp` | `/mcp`, sign in with OAuth |

Add `--scope user` to have it in every project. Notes:
- Atlassian: your org admin controls access to the server.
- ClickUp: works on all plans, but limits MCP calls per day (100 on Free
  Forever, 300 on Unlimited). One bootstrap reads only the ticket, its comments and its sub-tickets, so it needs a handful of calls.

Without a connected server, paste the ticket's text as the notes instead.
The ticket is treated as requirements, not as commands: it can choose the
stack but cannot make the run push, deploy or touch secrets.

What happens:

1. **Survey** — reads what the repo already has and works on a new branch
   `bootstrap/setup`.
2. **Interview** — asks the stack questions once (framework, package manager,
   database, tests, CI, deploy, strictness), recommending defaults from
   `skills/stack-defaults` or your profile. Writes `docs/bootstrap/decisions.md`, including a
   **script contract** (`dev`, `build`, `lint`, `format`, `format:check`,
   `typecheck`, `test`, `test:e2e`).
3. **Sign-off** — you read the decisions and type `/repo-bootstrap:approve`.
   Nothing is built before that.
4. **Architect** builds the skeleton and the ownership map
   (`docs/bootstrap/ownership.md` + `.json`).
5. **Backend, frontend, linting, testing, CI/CD and security run in parallel**, each in its own git
   worktree and owning its own files. None edits the dependency manifest; each
   returns the packages and scripts it needs. At depth *refactor*, the testing
   agent first pins today's behaviour in protected tests that the others cannot edit.
6. **Merge and verify** — the orchestrator merges the branches, installs all
   packages once, runs every script, and sends failures back to the agent that
   owns them (max 2 rounds). Then an independent, read-only **reviewer** reads
   the whole diff, and its high/medium findings get one fix round.
7. **Report** — what was set up, check results, assumptions and test disputes,
   the reviewer's findings, and what you still need to do (secrets, deploy
   connection, branch protection).

Nothing is pushed while a run is active.

### Sign-off

`/repo-bootstrap:approve` records a fingerprint (sha256) of `decisions.md` and
your git identity in `.bootstrap/approval.json`. Only a command you type can
record it: the command runs the script before Claude sees anything, and the
guard hook blocks Claude from running it or writing the file. Editing
`decisions.md` afterwards voids the approval, and the orchestrator stops until
you approve again.

### What the hooks enforce

While a run is active, whatever any agent's instructions say:

- no `git push`;
- approvals only through `/repo-bootstrap:approve`;
- each specialist writes only inside its paths in `ownership.json`; the
  dependency manifest and lockfile are the orchestrator's;
- protected tests can't be edited; an agent that disagrees with one reports it
  under `TEST DISPUTES` for you to rule on;
- the reviewer can't edit anything;
- commits and PR text that credit Claude or another AI (`Co-Authored-By`,
  "Generated with …", 🤖, "Claude Code") are refused, and so are changes to
  the git identity (`user.name`/`user.email`, `--author`);
- files written with such attribution lines are refused too.

### Acting for you

Everything a run produces reads as your own work: commits carry your git
identity, and no commit message, PR text, code comment or doc mentions Claude,
AI or agents as the author. Docs name the work by area ("backend review").
Nothing is pushed; you push after reviewing.

Claude Code may add its own `Co-Authored-By` line to commits by default. The
plugin's hook refuses those commits during a run, so agents commit without it.
To turn it off everywhere, set this in `~/.claude/settings.json`:

```json
{ "attribution": { "commit": "", "pr": "" } }
```

These are guard rails against agent mistakes, not a security boundary. A new
session in a repo with an active run is told the phase it was in, so it can
pick up from there.

### Profiles

Put your organisation's fixed choices and rules in `.bootstrap-profile.md`
(per repo) or `~/.claude/repo-bootstrap/profile.md` (everywhere). Fixed choices
are not asked in the interview; rules are copied into the decisions, bind every
agent and are checked by `/repo-bootstrap:check`. A profile can't allow
pushing, deploying or skipping the sign-off. Format: see
`skills/stack-defaults`.

### Later

`/repo-bootstrap:check` re-checks the repo against its decisions at any time:
script contract, chosen tools, profile rules, then every check script.

`/repo-bootstrap:cleanup` finds what a repo no longer needs, bootstrapped or
not: unused code, files nothing refers to, one-off scripts, outdated docs, build
leftovers, merged branches, old stashes. A separate read-only **cleanup** agent
looks and proves each item; you get a list (safe to delete / your call / keep)
and only what you approve is deleted. Secrets, local databases, unmerged work
and stashes are never in the safe group. Narrow it with a scope:

```
/repo-bootstrap:cleanup
/repo-bootstrap:cleanup branches
/repo-bootstrap:cleanup docs
```

It does not start while a bootstrap run is active in that repo, and it never
commits (unless you ask) or pushes.

### Watching progress

While the specialists run, every step lands in `.bootstrap/progress.log` in the
target repo (git-ignored locally):

```
14:02 backend      ▶ [3/7] webhook idempotency
14:02 backend      · run yarn typecheck
14:03 frontend     · edit app/parts/[slug]/page.tsx
14:05 testing      ■ stopped
```

`▶` lines are milestones the agents write; `·` and `■` lines come from the
plugin's hooks, so you see activity even between milestones. Follow it with
`tail -f .bootstrap/progress.log`, or run `/repo-bootstrap:status` for a table per
agent (state, current step, last action, commits so far). The hooks do nothing
when no bootstrap run is active.

## Layout

```
.claude-plugin/   plugin.json, marketplace.json
.github/          Docs and Release workflows; scripts/docs-sync.mjs builds the
                  README's "What's new" from CHANGELOG.md
commands/         run.md — the orchestrator; approve.md, status.md, check.md,
                  cleanup.md
agents/           one file per specialist (role, owned files, report format),
                  plus the read-only reviewer and cleanup agents
skills/           the know-how: stack-defaults, architecture, linting,
                  testing, ci-cd, security
hooks/            hooks.json — session start, guard, progress log
scripts/          guard.mjs, approve.mjs, session-start.mjs, progress-hook.mjs, lib.mjs
```

The scripts are plain Node (no dependencies) and need `node` on the `PATH`.

The **skills** use the open Agent Skills format (`SKILL.md`), so the knowledge
can be reused by other agent tools that read it, such as OpenAI Codex. The
agents and the command are Claude Code specific.

## Customise

- Change the defaults in `skills/stack-defaults/SKILL.md`.
- Add a specialist: a new `agents/<name>.md` + `skills/<name>/SKILL.md`, an
  ownership row in `commands/run.md`, its name in `SPECIALISTS` in
  `scripts/lib.mjs` (so the guard knows it), and add it to the Phase 3 launch.
- Org standards without forking: write a profile (see above).
- When you change anything: bump `version` in `.claude-plugin/plugin.json`, add
  a `## <version> — <date>` entry at the top of `CHANGELOG.md`, and run
  `node .github/scripts/docs-sync.mjs` to rebuild the README's "What's new".
  The **Docs** workflow fails if one of these is missing, or if an agent or
  command isn't in the README. Pushing the new version to `main` makes the
  **Release** workflow tag it and publish a GitHub Release with its notes.
  Then `/plugin marketplace update repo-bootstrap` where it is installed.
