# Evidence System

Use this reference when a user asks Codex Flow to capture proof, monitor logs, capture screenshots, or post evidence to a PR.

## Artifact Contract

Prefer this run folder shape:

```text
ai/flows/<flow-name>/<timestamp>/
  run.md
  evidence.json
  session-log.json
  browser-console.log
  browser-errors.log
  server.log
  network.json
  failed-requests.json
  screenshots/
  viewer.html
```

Capture only what active Codex capabilities or existing repo tools support. Never claim screenshots, console logs, server logs, or network logs exist unless the artifact was actually produced.

## Native Tool Preference

1. Use `browser-use:browser` for direct local browser verification, screenshots, clicks, typing, and inspection.
2. Use Codex terminal to start the app or run the repo's existing checks and test scripts.
3. Use GitHub connector/plugin capabilities for PR context and proof comments.
4. Use `gh` only as a fallback when the GitHub connector/plugin is unavailable.

Codex Flow must not install, bundle, or run an independent browser automation session. It coordinates Codex-native capabilities and records their outputs.

## Redaction

Before saving logs, redact:

- API keys and tokens.
- Authorization headers.
- Cookies.
- Private keys.
- Password-like assignments.
- Live customer or production data.

## PR Proof

A PR proof comment should include:

- Flow name and user request.
- Pass/fail/blocked status.
- Execution path, such as `browser-use:browser + GitHub connector`.
- Screenshot list or gallery when screenshots exist.
- Console, server, and network error counts.
- Branch and commit.
- Evidence folder or viewer link.
