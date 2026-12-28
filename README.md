# repo-bootstrap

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

Two modes, picked automatically:

- **new** — an empty repo: the agents build it.
- **existing** — real code: each agent reviews its area, writes
  `docs/bootstrap/review-<agent>.md`, then acts at the depth you choose
  (review only / review + safe fixes / refactor). Existing tools are kept unless
  you allow replacing them.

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
/repo-bootstrap:bootstrap PROJ-123
/repo-bootstrap:bootstrap https://app.clickup.com/t/86abc123
```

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
   `skills/stack-defaults`. Writes `docs/bootstrap/decisions.md`, including a
   **script contract** (`dev`, `build`, `lint`, `format`, `format:check`,
   `typecheck`, `test`, `test:e2e`).
3. **Architect** builds the skeleton.
4. **Backend, frontend, linting, testing, CI/CD and security run in parallel**, each in its own git
   worktree and owning its own files. None edits the dependency manifest; each
   returns the packages and scripts it needs.
5. **Merge and verify** — the orchestrator merges the branches, installs all
   packages once, runs every script, and sends failures back to the agent that
   owns them (max 2 rounds).
6. **Report** — what was set up, check results, assumptions made, and what you
   still need to do (secrets, deploy connection, branch protection).

Nothing is pushed unless you ask.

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
