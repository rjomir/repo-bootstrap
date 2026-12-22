---
name: security
description: Security baseline for a new project — dependency updates and audit, secret scanning, static analysis, env hygiene, SECURITY.md and repo settings. Use when hardening a repo or setting up security tooling.
---

# Security baseline

## Principles
1. **Secrets never reach git.** `.env*` ignored except `.env.example`; secret
   scanning in CI (gitleaks) and GitHub push protection on.
2. **Dependencies are watched.** Dependabot (or Renovate) for the package
   ecosystem **and** `github-actions`, weekly, grouped minor/patch updates.
   An audit step fails CI on high/critical advisories.
3. **Static analysis on every PR.** CodeQL for JS/TS, Python, Go, Java… (free for
   public repos; private repos need GitHub Advanced Security — if unavailable,
   use Semgrep CE instead and say so).
4. **Least privilege in workflows.** `permissions:` per workflow/job; pin
   third-party actions to commit SHAs; never `pull_request_target` with checkout
   of PR code.
5. **Report, don't rewrite.** Findings in other agents' files go in the report
   with file:line and a fix; you only edit files you own.

## Files
- `SECURITY.md`: supported versions, how to report a vulnerability (private
  channel, GitHub private vulnerability reporting), response time.
- `.github/dependabot.yml`: ecosystems found in the repo + `github-actions`;
  `schedule: weekly`; `groups` for minor/patch.
- `.github/workflows/security.yml`: on PR, push to default branch and weekly
  schedule; jobs: `audit` (`pnpm audit --prod --audit-level=high`,
  `pip-audit`, `govulncheck`), `secrets` (gitleaks), `codeql` or `semgrep`.
- `.env.example`: every variable the config module reads, with safe dummy
  values and a one-line comment each.

## Skeleton review checklist
- `.gitignore` covers `.env*`, keys, coverage, build output
- No credentials, tokens or private URLs in committed files
- Config validated at startup; no secret logged
- Web: security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy,
  frame-ancestors), CORS not `*` with credentials, cookies `HttpOnly; Secure;
  SameSite`
- API: input validation at the boundary, rate limiting on auth/write routes,
  parameterized queries only
- Debug/dev flags off in production config
- Containers run as non-root

## Repo settings to recommend (user switches them on)
Secret scanning + push protection, Dependabot alerts and security updates,
private vulnerability reporting, branch protection on the default branch
(require PR + passing `checks`, `build`, `e2e`, `security`).

## docs/bootstrap/security.md
What runs where, how to handle a Dependabot PR, how to add a secret, how to
report an issue, open findings.
