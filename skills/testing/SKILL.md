---
name: testing
description: How to set up unit and end-to-end testing for a new project — runner config, example tests, coverage, determinism rules. Use when configuring Vitest, Jest, Playwright, pytest or go test.
---

# Testing baseline

## Principles
1. **Tests next to the code** for unit tests (`foo.ts` + `foo.test.ts`) unless
   the stack's convention is a `tests/` folder (Python). E2E tests in `e2e/`.
2. **Fast and deterministic.** No real network, no real clock, no sleeps, no
   order dependence. Fake time and HTTP at the boundary.
3. **Example tests teach the pattern.** Write 1–2 unit tests on real skeleton
   code and 1 e2e smoke test — not placeholder `expect(true).toBe(true)`.
4. **E2E starts the app itself** (Playwright `webServer`, pytest fixture) so
   `test:e2e` works with one command locally and in CI.
5. **Coverage measured, threshold only in strict mode** (70% lines to start;
   raise it later, never lower it silently).

## TypeScript
- Vitest: `vitest.config.ts` (or inside `vite.config.ts` if Vite is already
  used), `environment` = `node` for server code, `jsdom`/`happy-dom` only for
  component tests. `test` = `vitest run`. Coverage via `@vitest/coverage-v8`,
  reporters `text` + `lcov`, output in `coverage/`.
- Playwright: `playwright.config.ts` with `webServer` running the production
  build (`build` then start) on a fixed port, `retries: 2` only in CI,
  `trace: 'on-first-retry'`, Chromium only to start. `test:e2e` =
  `playwright test`. Report the browser install step
  (`playwright install --with-deps chromium`) for CI.
- Component tests: Testing Library (`@testing-library/react` etc.) if the
  framework has UI.

## Python
pytest in `pyproject.toml` (`[tool.pytest.ini_options]`, `testpaths`,
`addopts = "-q --strict-markers"`), pytest-cov, `httpx` + `TestClient` for API
tests, `tests/conftest.py` for fixtures.

## Go
Table-driven tests, `go test ./... -race -cover`, `httptest` for handlers.

## docs/bootstrap/testing.md
How to run each kind, where tests live, the example patterns, how to debug a
failing e2e test (trace viewer / `--headed`), coverage rules.
