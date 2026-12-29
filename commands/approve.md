---
description: Sign off the bootstrap decisions (docs/bootstrap/decisions.md) so the agents may start. Only you can run this; editing the file afterwards voids the sign-off.
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/approve.mjs" *)
---

The user typed `/repo-bootstrap:approve`. The plugin has already tried to record the sign-off. This is the result:

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/approve.mjs" approve
```

Tell the user plainly what happened, from the result above:

- **APPROVED** or **ALREADY APPROVED** — confirm it, then continue the bootstrap from Phase 2.
- **APPROVAL NOT RECORDED** — say why in one sentence and what has to happen first.

Do not run `approve.mjs approve` yourself: the sign-off is the user's act, and the plugin's hook blocks it.

Anything the user wrote after the command is a comment for you, not part of the approval: $ARGUMENTS
