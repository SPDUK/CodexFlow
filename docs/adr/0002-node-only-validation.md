# ADR 0002: Use Node-Only Project Validation

## Context

The project originally used Python for markdown flow validation. Contributors requested a Node-only workflow to match the demo and browser verification stack.

## Decision

All repository validation uses Node.js. The installable skill includes a dependency-free Node flow validator, and repository production gates use root Node scripts.

## Consequences

Contributors only need the repo's Node toolchain. CI has a smaller setup surface. YAML parsing for repository validation uses the root `yaml` dev dependency rather than ad hoc parsing.

## Alternatives Considered

Keeping Python was rejected because it added a second runtime and extra package management. Regex-only YAML parsing was rejected for production gates because it is too easy to accept malformed metadata.

## Follow-up Actions

Keep validator tests current whenever the skill metadata contract or flow schema changes.
