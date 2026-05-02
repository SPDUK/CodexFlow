# ADR 0004: Use Codex-Native Install And Update

## Context

Codex can install a skill from a GitHub folder URL through `$skill-installer`. Codex Flow should optimize for Codex App users, not ask them to manage a separate external distribution channel.

Users should have one obvious install prompt and one obvious update prompt.

## Decision

The public install instructions point at `main`:

```text
Use $skill-installer to install:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

The installed skill includes `metadata.source_url`. After installation, users should be able to ask Codex:

```text
Update my installed $codex-flow skill.
```

When handling update requests, Codex should read `metadata.source_url`, remove only the local installed `codex-flow` skill folder if the installer refuses to overwrite it, and reinstall from that source.

## Consequences

Users do not need to remember the GitHub repo after first install. The update implementation stays Codex-native and avoids external package management as a user-facing distribution path.

## Alternatives Considered

External package distribution was considered because it provides versioned CLI installs and updates. It was rejected for the product path because Codex Flow is intentionally optimized for Codex, and Codex App skill installation is the better fit for users.

Tagged GitHub install URLs were considered for immutable skill installs. This project currently values a simple latest-version install path with CI-protected `main`.

Supporting non-Codex agent installers was rejected because Codex Flow is intentionally optimized for Codex.

## Follow-up Actions

Keep CI required on pull requests before merging to `main`. Continue watching Codex-native skill installation capabilities and match first-party update behavior if Codex exposes a better update API.
