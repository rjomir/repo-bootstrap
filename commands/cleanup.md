---
description: Find what this repo no longer needs — unused code, unreferenced files, one-off scripts, outdated docs, build leftovers, merged branches — and delete only what you approve. Works in any repo, bootstrapped or not.
argument-hint: "[optional scope: a folder, 'branches', 'docs', 'local files']"
---

# Repository cleanup

Report first; delete only after the user says yes. Scope from the user (may be
empty, meaning the whole repo): $ARGUMENTS

## 1. Check
- Not a git repo: stop and say so; without git, deletions cannot be undone.
- `~/.claude/repo-bootstrap/active.json` exists and names this repo: stop; a
  bootstrap run is using its branches, worktrees and files. Suggest
  `/repo-bootstrap:status`.
- Note uncommitted changes (`git status --short`). They are the user's work:
  never part of the cleanup.

## 2. Look
Launch `repo-bootstrap:cleanup` in the foreground with the repo path and the
scope. It only reads. Then check its Safe group yourself before showing it:
search once more for each tracked file's name, and confirm each branch is
merged. Move anything doubtful to "Your call".

## 3. Show the list
Three groups — **Safe to delete**, **Your call**, **Keep** — with size and a
short reason for each item, and the total space freed. Say what was not checked.
Nothing is deleted yet; say that too. End with one question that names exactly
what you would delete. If there is nothing worth deleting, say so and stop.

## 4. Delete what was approved, and nothing else
- A general "yes" covers only what the question named. Secrets, local databases,
  user data, unmerged branches and stashes need a yes that names that item.
- Look inside untracked files and folders just before deleting them. If you find
  something the list did not mention, leave the item and ask.
- **Tracked files:** `git rm`, plus the references to them (docs, config,
  ignore lists). Unused dependencies: remove them with the package manager.
- **Untracked and ignored files:** delete by exact path, never with a wildcard
  at the repo root and never with `git clean`.
- **Branches:** `git branch -d`. Use `-D` only for a branch approved as a forced
  delete, and note its hash first. Do not delete remote branches; list them for
  the user.
- If a delete is blocked by a permission rule or a hook, do not get it done
  another way (another tool, a script, a make target). Finish the rest and give
  the user the exact command to run.

## 5. Verify and report
- If tracked files or dependencies changed, run the repo's `lint`, `typecheck`,
  `test` and `build` (contract names from `docs/bootstrap/decisions.md` when
  present). If something breaks because of a deletion, restore that item and
  say so.
- Do not commit unless the user asks, and never push.
- Act for the user: any commit uses their git identity, and nothing you write
  (commit message, file, comment) credits Claude, AI or agents as its author.
- Report: deleted, left for the user (with commands), kept, check results, and
  the hash of every force-deleted branch.
