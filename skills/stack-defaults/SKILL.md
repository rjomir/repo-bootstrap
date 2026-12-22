---
name: stack-defaults
description: Default technology choices for a repo bootstrap — the recommended answer to every interview question and the fallback whenever a bootstrap agent faces an open choice.
---

# Stack defaults

Use these when the user has not chosen otherwise. Always prefer what the repo
already uses over these defaults. Use the current stable/LTS release of each tool
at the time you run; never pin to a version from memory without checking the
registry (`npm view <pkg> version`, `pip index versions <pkg>` …).

## TypeScript / JavaScript (default family)

| Area | Default | Alternatives worth offering |
|---|---|---|
| Runtime | Node.js current LTS | Bun |
| Package manager | pnpm | npm |
| Full-stack web app | React Router (framework mode) + Vite | Next.js (App Router), Nuxt |
| API service | Hono on Node | Fastify, NestJS |
| Library / CLI | TypeScript + tsup | unbuild |
| Language settings | TypeScript `strict: true` | — |
| Database | PostgreSQL + Drizzle ORM | Prisma |
| Unit tests | Vitest | Jest |
| E2E tests | Playwright | Cypress |
| Lint | ESLint flat config + typescript-eslint | Biome (lint + format in one) |
| Format | Prettier | Biome |
| Git hooks | lefthook | husky + lint-staged |
| CI | GitHub Actions | GitLab CI |
| Deploy | Vercel (web apps), container (APIs) | Netlify, Fly.io, Cloudflare |
| Dependency updates | Dependabot | Renovate |

## Python

| Area | Default |
|---|---|
| Version / env / packages | uv, `pyproject.toml` |
| Web API | FastAPI |
| Lint + format | Ruff |
| Types | mypy (strict) or pyright |
| Tests | pytest (+ pytest-cov) |
| E2E | Playwright for Python, or httpx against a running app |

## Go

Go modules, `golangci-lint`, `gofmt`/`goimports`, `go test` with `-race`,
`govulncheck`.

## Strictness

- **strict** (default): lint warnings fail CI, coverage threshold 70% lines on
  new projects, type checker in strict mode.
- **relaxed**: warnings allowed, no coverage threshold.
