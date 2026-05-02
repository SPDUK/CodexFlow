# ADR 0003: Markdown Flows Are The Source Of Truth

## Context

Codex Flow needs flow definitions that humans can review and agents can execute. Generated Playwright tests are useful, but they are not always appropriate during early feature iteration.

## Decision

Markdown files under `ai/flows/` are the source of truth. Playwright E2E tests are generated or updated only after explicit approval and after the browser flow has stabilized.

## Consequences

Teams can review and maintain workflows without reading test code. E2E coverage stays tied to verified user journeys instead of implementation details.

## Alternatives Considered

Using Playwright specs as the only source of truth was rejected because test code is harder for non-test authors to edit and tends to capture implementation detail. JSON flow definitions were rejected because markdown is easier to review and patch.

## Follow-up Actions

Continue enforcing flow schema validation and index consistency in CI.
