---
name: architecture
description: How to lay out a new project's skeleton — folder structure, layering, config and env handling, and the architecture doc. Use when scaffolding or restructuring a repo.
---

# Architecture baseline

## Principles
1. **Official generator first.** If the framework ships a scaffolder, use it
   (non-interactive flags) and then trim; don't hand-roll what it produces.
2. **Small, boring, obvious.** Only folders that have something in them. No
   placeholder abstractions ("services/", "utils/" with nothing in them).
3. **Feature folders over type folders** once there is more than one feature:
   `src/features/orders/{api,ui,model}` beats `src/controllers`, `src/models`.
4. **One direction of dependencies:** UI → application logic → data access.
   Shared code lives in `src/shared/` (or `lib/`) and never imports from features.
5. **Config from the environment.** One module reads and validates env vars at
   startup (e.g. zod / pydantic-settings) and exports typed config. Nothing else
   reads `process.env` / `os.environ` directly. Every variable appears in
   `.env.example` (the security agent writes that file; list the names in your
   report).
6. **No persistent-process assumptions** for anything deployed serverless: state
   lives in the database or a store, not in memory.

## Typical layouts

Web app (TS):
```
src/
  app/            # routes/pages, entry
  features/<x>/   # one folder per feature
  shared/         # cross-feature UI + helpers
  server/         # server-only code (db, auth, integrations)
  config.ts       # validated env
public/
docs/architecture.md
```

API service (TS or Python):
```
src/
  routes/ or api/
  domain/         # pure logic, no I/O
  infra/          # db, queues, external APIs
  config
tests/            # if the stack keeps tests apart
```

## Files every repo gets
- `.gitignore` covering deps, build output, coverage, `.env*` except `.env.example`, OS/editor files
- `.editorconfig` (utf-8, lf, 2 spaces TS / 4 spaces Python, final newline)
- runtime version pin (`.nvmrc` / `engines` / `.python-version` / `go.mod` go line)
- `README.md` and `docs/architecture.md`

## Review checklist (existing mode; rank high / medium / low)
- Folders match what is in them; no near-duplicate homes for the same thing
  (`lib/` vs `utils/` vs `helpers/`).
- Server-only code cannot leak into the client bundle; one clear boundary.
- Dependencies point one way (UI → logic → data); no feature importing another
  feature's internals.
- One validated config module; no scattered `process.env` reads.
- Dead code, unused dependencies, leftover template/demo files.
- Generated files and build output not tracked in git; `.gitignore` complete.
- Several apps in one repo: either a real workspace (`apps/*`, `packages/*`,
  workspace-aware package manager, shared config) or separate repos — never
  loose sibling folders with copied code.
- README tells a new developer how to run it in under 5 minutes, and is true.

## docs/architecture.md template
```markdown
# Architecture
## Overview      — 3 sentences: what, for whom, main moving parts
## Layout        — tree with one line per folder
## Rules         — dependency direction, where config lives, naming
## Decisions     — | decision | why | (3–5 rows)
## Running       — script contract table
```
