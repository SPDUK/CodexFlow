# Main Release Checklist

Use this checklist before merging changes that should become the latest public Codex Flow install.

1. Confirm `npm test` passes from the repository root.
2. Confirm CI is green on the pull request.
3. Confirm `.agents/skills/codex-flow/SKILL.md` has `name: codex-flow`.
4. Confirm `.agents/skills/codex-flow/agents/openai.yaml` mentions `$codex-flow`.
5. Confirm `CHANGELOG.md` has an entry for the change.
6. Merge to `main`.
7. Share these latest-install instructions:

```text
Open Codex, start a new chat, and paste:

Install this Codex skill from GitHub:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

8. Restart Codex after installation and verify `$codex-flow` is available.

## Rollback

If `main` breaks installation or validation, revert the breaking merge or branch from the previous known-good commit and merge a fix after CI passes.
