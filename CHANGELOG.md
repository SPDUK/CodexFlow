# Changelog

## Unreleased

- Reworked Codex Flow as a Codex-native coordinator around `$skill-installer`, `browser-use:browser`, Codex terminal, and GitHub plugin capabilities.
- Added a README capability matrix showing which outcomes are fully Codex-native and which require repo-native or fallback tooling.
- Added functional TypeScript evidence helpers for `run.md`, `evidence.json`, `viewer.html`, artifact discovery, log redaction, capability metadata, and PR comment formatting.
- Updated the Codex skill to remove non-Codex distribution assumptions and explicitly state that Codex Flow does not own a separate Playwright/browser session.
- Added TypeScript tests for evidence, logs, Codex capability metadata, and PR comments.

## 0.1.0

- Added root Node command surface for skill, flow, install, validator, and demo checks.
- Added YAML-backed skill package validation.
- Added install smoke testing for clean Codex skill installs.
- Added markdown flow schema validation and demo flow validation.
- Reworked installation guidance around latest `main` as the public install channel.
- Added the Flowie demo app with Playwright E2E coverage and committed flow evidence.
