# ADR 0004: Use Main As The Latest Install Channel

## Context

Codex can install a skill from a GitHub folder URL. Users should have one obvious command that installs the current maintained version.

## Decision

The public install instructions point at `main`:

```text
Open Codex, start a new chat, and paste:

Install this Codex skill from GitHub:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

Development work should happen on branches and merge to `main` only after CI passes.

## Consequences

Users always get the latest maintained skill without needing to choose a release tag. Maintainers must keep `main` releasable and protected by CI.

## Alternatives Considered

Tagged install URLs were considered for immutable releases, but this project currently values a simpler latest-version install path. Installing from feature branches remains available for contributor testing only.

## Follow-up Actions

Keep CI required on pull requests before merging to `main`.
