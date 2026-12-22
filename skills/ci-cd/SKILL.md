---
name: ci-cd
description: How to write a CI pipeline and deploy setup for a new project — job layout, caching, script-contract commands, secrets and deploy targets. Use when creating GitHub Actions or other CI/CD config.
---

# CI/CD baseline

## Principles
1. **CI only calls script-contract names** (`format:check`, `lint`,
   `typecheck`, `test`, `test:e2e`, `build`). Tool flags live in the scripts, so
   local and CI behave the same.
2. **Fail fast, in parallel:** one quick `checks` job (format, lint, typecheck,
   unit tests) and separate `build` and `e2e` jobs. E2E needs `build`.
3. **Triggers:** `pull_request` and `push` to the default branch. Add
   `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }`.
4. **Reproducible installs:** frozen lockfile (`pnpm install --frozen-lockfile`,
   `npm ci`, `uv sync --frozen`), runtime version read from the repo's pin file.
5. **Cache the package store** via the setup action's built-in cache.
6. **Least privilege:** top-level `permissions: contents: read`; widen per job only
   when needed. Pin third-party actions to a full commit SHA with a version
   comment; official `actions/*` may use major tags.
7. **Secrets never in files.** Read from CI secrets; document each one.
8. **Artifacts on failure:** upload Playwright report/traces and coverage.

## GitHub Actions skeleton (Node + pnpm)
```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm format:check
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
  build:
    runs-on: ubuntu-latest
    steps: [ …same setup…, run: pnpm build ]
  e2e:
    needs: build
    runs-on: ubuntu-latest
    steps: [ …same setup…, run: pnpm exec playwright install --with-deps chromium, run: pnpm test:e2e, upload playwright-report on failure ]
```
Check the current major versions of each action before writing; the ones above
are a shape, not a pin.

## Deploy
- **Vercel:** prefer the Vercel Git integration (no deploy job needed); add
  `vercel.json` only for settings that differ from defaults (region, build
  command). Previews per PR come for free.
- **Container:** multi-stage `Dockerfile` (deps → build → slim runtime, non-root
  user, `HEALTHCHECK`), `.dockerignore`; CI job builds the image on PRs and
  pushes to a registry (GHCR) on the default branch.
- **None yet:** CI only; note in the doc how to add deploy later.

## docs/bootstrap/ci-cd.md
Jobs and triggers, required secrets/variables and where to set them, how to
rerun, how deploys and previews work, branch protection to require `checks`,
`build`, `e2e`.
