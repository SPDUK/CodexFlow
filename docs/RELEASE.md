# Release Checklist

Use this checklist before merging changes that should become the latest public Codex Flow install.

1. Confirm the root validation suite passes locally and in CI.
2. Confirm CI is green on the pull request.
3. Confirm `.agents/skills/codex-flow/SKILL.md` has `name: codex-flow`, Codex-only wording, and `metadata.source_url`.
4. Confirm `.agents/skills/codex-flow/agents/openai.yaml` mentions `$codex-flow`.
5. Confirm `CHANGELOG.md` has an entry for the change.
6. Merge to `main` only after checks pass.
7. Share the Codex-native install path:

```text
Use $skill-installer to install:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

8. Restart Codex after skill installation and verify `$codex-flow` is available.
9. Verify the update prompt works from an installed copy:

```text
Update my installed $codex-flow skill.
```

## Rollback

If `main` breaks Codex-native installation or validation, revert the breaking merge or branch from the previous known-good commit and merge a fix after CI passes.
