---
description: Check that this repo still matches its bootstrap decisions — script contract, chosen tools, profile rules — and run every check. Read-only; run it any time after a bootstrap.
---

# Bootstrap conformance check

Change nothing. Report only.

1. Read `docs/bootstrap/decisions.md`. If it does not exist, say this repo was
   not bootstrapped and stop. Also read `docs/bootstrap/ownership.md` if present.
2. **Sign-off:** if a run is active (`~/.claude/repo-bootstrap/active.json`
   names this repo), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/approve.mjs" verify`
   and report its line.
3. **Script contract:** for every name in the contract, find where it is defined
   (package.json script, Makefile target, task-runner task) and that it points to
   the tool the decisions name. Missing or re-pointed names are findings.
4. **Decisions vs repo:** for each decision line (framework, package manager,
   runtime version, database/ORM, test runners, CI, deploy, strictness), check
   the repo still uses it: config files present, lockfile type, CI file, runtime
   pin. In strict mode also check the coverage threshold and that lint warnings
   fail.
5. **Profile rules:** if the decisions have a `## Profile rules` section, check
   each rule that can be checked from the files (branch names, required files,
   commit message rules on the last 20 commits).
6. **Run** `format:check`, `lint`, `typecheck`, `test`, `build` in that order
   (skip names the contract omits; `test:e2e` only if it needs no external
   service). Do not stop at the first failure.

Answer with one table — check · result (pass / fail / drift / n/a) · detail
(file:line or the first lines of the failing output) — then a one-line verdict.
