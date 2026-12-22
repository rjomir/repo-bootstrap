---
name: linting
description: How to set up linting, formatting, type checking and git hooks for a new project so they agree with each other and with CI. Use when configuring ESLint, Prettier, Biome, Ruff, mypy, golangci-lint or pre-commit hooks.
---

# Linting baseline

## Principles
1. **Formatter and linter never fight.** Either one tool does both (Biome, Ruff)
   or the linter has all formatting rules off (`eslint-config-prettier`).
2. **Same commands locally, in hooks and in CI.** Hooks and CI call the
   script-contract names (`lint`, `format:check`, `typecheck`), never raw tool
   invocations with different flags.
3. **Hooks are fast.** Pre-commit runs format + lint on staged files only.
   Type check and tests belong in CI (optionally pre-push), not pre-commit.
4. **Start clean.** After setup the skeleton must pass with zero warnings; never
   commit a config whose first run shows hundreds of errors.
5. **Few custom rules.** Use the recommended presets; add a rule only with a
   comment saying why.

## TypeScript (ESLint + Prettier)
- `eslint.config.js` (flat config): `@eslint/js` recommended,
  `typescript-eslint` recommended-type-checked (strict mode: strict-type-checked),
  framework plugin if any (react, react-hooks, next), `eslint-config-prettier`
  last. Ignore build output and coverage.
- `.prettierrc` minimal (only deviations from defaults) + `.prettierignore`.
- `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`,
  `noImplicitOverride: true`. `typecheck` = `tsc --noEmit`.
- Scripts: `lint` = `eslint . --max-warnings=0` (strict) or `eslint .`;
  `format` = `prettier --write .`; `format:check` = `prettier --check .`.

## TypeScript (Biome alternative)
`biome.json` with recommended rules; `lint` = `biome lint .`, `format` =
`biome format --write .`, `format:check` = `biome format .`.

## Python
Ruff for lint and format in `pyproject.toml` (`select = ["E","F","I","B","UP","S"]`
as a start); `lint` = `ruff check .`, `format` = `ruff format .`,
`format:check` = `ruff format --check .`; mypy or pyright strict for `typecheck`.

## Go
`.golangci.yml` with default linters + `gofmt`, `goimports`, `errcheck`,
`staticcheck`; `lint` = `golangci-lint run`.

## Git hooks
lefthook (`lefthook.yml`) or pre-commit (`.pre-commit-config.yaml`). Install step
goes in the report so the orchestrator adds it (e.g. a `prepare` script).

## docs/bootstrap/linting.md
Tools and why, the commands, how to auto-fix, how to disable a rule properly
(inline with reason), what the hooks do.
