---
name: codex-flow
description: Codex-native product flow verification with markdown flow docs, screenshot evidence, logs, optional repo-native E2E finalization, and PR proof comments. Use when Codex is asked to implement or verify a feature in the browser, capture screenshots, monitor console/server/network logs, update ai/flows documentation, or post verification proof to a GitHub PR.
metadata:
  source_url: "https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow"
---

# Codex Flow

Use this skill as a Codex-only coordinator for product flow work. Codex Flow does not own a separate browser runner. It tells Codex when and how to compose existing Codex skills, built-in terminal execution, GitHub integration, and the consuming repo's own tools.

## Native Principle

Prefer Codex-native capabilities first. Only use non-native tooling when it already belongs to the user's repository or when the user explicitly approves it.

Codex Flow must not install, bundle, or run its own independent browser automation session. If a repo already has E2E scripts, Codex may run those scripts through the Codex terminal as repo-native verification after user approval. Codex Flow evidence is based on screenshots, logs, flow notes, and PR proof.

## Codex Skills And Built-Ins

Integrate with these Codex capabilities when available:

- `$skill-installer`: install or refresh this skill from `metadata.source_url`.
- `browser-use:browser`: primary local browser verification for localhost, 127.0.0.1, file URLs, clicks, typing, inspection, and screenshots.
- Codex terminal: run the consuming repo's own scripts, checks, local server, and existing test commands.
- `github:github`: read PR, issue, and repository context before preparing proof.
- `github:yeet`: publish branches, commits, pushes, and draft PRs when explicitly requested.
- `github:gh-address-comments`: connect flow evidence to actionable PR review comments.
- `github:gh-fix-ci`: inspect CI/check failures that relate to broken flows.
- `openai-docs`: verify current Codex/OpenAI behavior when install or skill behavior changes.

Fallbacks:

- Existing repo E2E scripts: repo-native, not Codex Flow-owned. Use only when already present or explicitly approved.
- `gh` CLI: fallback for PR comments only when the GitHub connector/plugin is unavailable.

Do not depend on non-Codex agent features.

## Supported User Flows

These are valid Codex Flow requests:

- `Use $codex-flow to verify checkout and update the flow docs.`
- `Use $codex-flow to capture screenshot evidence showing this feature and post it to the PR.`
- `Use $codex-flow to capture screenshots, monitor logs, and tell me what broke.`
- `Use $codex-flow to turn the verified checkout flow into the repo's existing E2E test format.`

## Standard Workflow

1. Read project context: `PLAN.md`, `PRD.md`, existing `ai/flows/index.md`, relevant flow files, test setup, and app scripts.
2. Build or inspect the requested feature using repo patterns.
3. Run fast local checks through Codex terminal, using the repo's own scripts.
4. Verify in the browser with `browser-use:browser` whenever it satisfies the request.
5. Capture only evidence that Codex's active tools actually produce.
6. Store evidence under `ai/flows/<flow-name>/<timestamp>/`.
7. Update or create markdown flow documentation under `ai/flows/` when the completed flow is important enough to rerun.
8. If the user asks for PR proof, prefer the GitHub connector/plugin and use `gh` only as a fallback.
9. Ask before adding or generating long-term test files unless the user explicitly requested test finalization.

## Evidence Runs

Each evidence run should produce as many of these artifacts as the active Codex/repo tools support:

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

`run.md` is the human-readable summary. `evidence.json` is the machine-readable source for PR comments and viewers.

Always redact secrets from logs before saving evidence. Do not record passwords, tokens, session cookies, private customer data, or live production secrets.

## Flow Files

Use `ai/flows/*.md` as the source of truth. Keep `ai/flows/index.md` updated with one-line descriptions.

Every flow file must follow this shape:

```markdown
# Flow: checkout

## Purpose
Buy a product from clean state.

## Preconditions
- User is logged out.

## Steps
1. Navigate to `/login`.
2. Type `{test_user.email}` into `[data-testid="email"]`.
3. Type `{test_user.password}` into `[data-testid="password"]`.
4. Click `[data-testid="login-button"]`.

## Assertions
- URL contains `/checkout/success`.
- `[data-testid="order-confirmation"]` is visible.

## Evidence
- Latest run: `./checkout/2026-04-25/`

## Recovery
- If login fails, retry once.
- If an element is missing, inspect the DOM and prefer a stable selector before changing the flow.
```

Selector priority:

1. `[data-testid]`
2. Accessible role/name or `aria-label`
3. Stable visible text
4. DOM structure only as a last resort

If stable selectors are missing, suggest adding `data-testid` values instead of writing brittle tests.

## Mocked Requests

When a flow uses a mocked API, verify the mock as a first-class outcome:

- Make the request observable in the UI or test runtime, such as a request log, intercepted route, or `window.__mockRequests`.
- Assert the URL, method, important body fields, computed totals, and mock validation result.
- Keep the mock deterministic so the same flow can be rerun from a clean state.
- Prefer visible request logs for demo apps because Codex browser can validate them without private test hooks.

## Optional Test Finalization

Only enter this phase after explicit user approval unless the user directly requested test creation.

1. Re-run the markdown flow in the browser.
2. Capture screenshots after each major step when the active browser capability supports screenshots.
3. Store evidence next to the flow markdown in a same-named folder.
4. Generate or update the repo's existing E2E format. If none exists, ask before adding any test runner.
5. Keep the test aligned to the flow, but do not duplicate low-value implementation details.
6. Run the specific repo test first, then the broader E2E command if the repo has one.
7. Update the flow's `## Evidence` section with the latest evidence folder.
8. If requested, post PR proof with available screenshots, log counts, and the evidence folder.

Codex Flow evidence is screenshots, logs, flow notes, and PR proof.

## Codex-Native Install And Update

Install through Codex:

```text
Use $skill-installer to install:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

For updates, the user should be able to ask:

```text
Update my installed $codex-flow skill.
```

When handling an update request, read this skill's `metadata.source_url`. If the installed skill directory already exists and the installer refuses to overwrite it, remove only the local `codex-flow` skill folder and reinstall from `metadata.source_url`. Do not ask the user to remember the GitHub URL unless the installed copy is too old to include source metadata.

## References

- Read `references/flow-schema.md` when creating or updating markdown flows.
- Read `references/playwright-finalization.md` only when finalizing into an existing or user-approved repo E2E setup.
- Read `references/evidence-system.md` before capturing screenshots, logs, network evidence, or PR proof.
- Run `node scripts/validate-flow.mjs <flow.md>` after creating or editing a flow file.
