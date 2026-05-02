# ADR 0001: Keep The Skill Package Separate From Demos

## Context

Codex Flow contains an installable Codex skill and a Flowie demo app. If demo files are mixed into the skill folder, users install unnecessary app code and the skill becomes harder to audit.

## Decision

The installable skill lives only under `.agents/skills/codex-flow/`. Demo app code, demo flows, demo evidence, and demo Playwright tests live under `demo/flowie/`.

## Consequences

The skill remains self-contained and installable through Codex skill tooling. The demo can change independently as long as it continues to exercise the skill contract.

## Alternatives Considered

Bundling the demo inside the skill was rejected because Codex skills should contain only files that directly support the skill.

## Follow-up Actions

Keep install smoke tests in CI so accidental demo files or missing skill files are caught before release.
