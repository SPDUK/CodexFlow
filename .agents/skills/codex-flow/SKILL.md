---
name: codex-flow
description: Build, verify, document, and optionally convert product UI flows into Playwright E2E tests. Use when Codex is asked to implement a feature and prove it works in the browser, run or create markdown app flows under ai/flows, generate or update QA flow documentation, capture browser verification evidence, or as a final optional step turn a completed verified flow into Playwright tests and PR-ready screenshots.
---

# Codex Flow

Use this skill as the single orchestrator for feature delivery flows: build the feature, verify the real UI in Codex's browser tooling, document the working flow, and only then optionally generate Playwright E2E coverage.

## Available Browser Skills

Optimize for these currently available Codex skills:

- `browser-use:browser`: use the Codex in-app browser for local targets such as localhost, 127.0.0.1, file URLs, clicks, typing, inspection, screenshots, and direct user-requested browser checks.
- `playwright`: use terminal-driven Playwright for repeatable browser automation, snapshots, screenshots, form flows, extraction, and E2E test authoring.
- `proofshot`: use after building or modifying UI for visual verification with recorded evidence, browser errors, screenshots, and bundled proof artifacts.

Related skills to compose when relevant:

- `software-engineer-vertical-slice`: use to implement feature changes across frontend, backend, shared types, and error handling.
- `qa-edge-cases`: use when the user asks to harden a feature, define edge-case coverage, or create a test plan.
- `tech-lead-architecture`: use when flow work exposes structural boundaries, duplicated abstractions, or maintainability risks.

Do not treat generic web browsing as app verification. Internet lookup is for external facts; local feature verification should use `browser-use:browser`, `proofshot`, or `playwright`.

## Core Rule

Do not create or update E2E tests as part of every feature change. E2E generation is a final manual checkpoint after the feature works, the user has iterated, and the flow is stable enough to preserve.

At the end of a verified feature flow, ask a concise question: "Do you want me to turn this verified flow into a Playwright E2E test with screenshots?"

## Standard Workflow

1. Read project context: `PLAN.md`, `PRD.md`, existing `ai/flows/index.md`, relevant flow files, test setup, and app scripts.
2. Build the requested feature using repo patterns. If a dedicated implementation skill is available, compose with `software-engineer-vertical-slice`.
3. Run fast local checks such as lint, typecheck, unit tests, or build according to the repo.
4. Verify in the browser:
   - Prefer `browser-use:browser` when the user asks for built-in browser interaction or when exploring a local app manually.
   - Use `proofshot` after UI changes when visual evidence, screenshots, or browser error capture are needed.
   - Use `playwright` when repeatable automation, screenshots at each step, or E2E test generation is needed.
5. Iterate until the feature works as expected.
6. Update or create markdown flow documentation under `ai/flows/` when the completed flow is important enough to rerun.
7. Ask whether to generate the optional Playwright E2E test.
8. If approved, re-verify the flow, capture screenshots after each major step, write the Playwright test, run it, and include the screenshots in the PR.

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
- Prefer visible request logs for demo apps because both the built-in browser and Playwright can validate them without private test hooks.

## Optional E2E Finalization

Only enter this phase after explicit user approval.

1. Re-run the markdown flow in the browser.
2. Capture screenshots after each major step.
3. Store evidence next to the flow markdown in a same-named folder:
   - Flow: `ai/flows/checkout.md`
   - Evidence: `ai/flows/checkout/2026-04-25/01-login.png`
   - Run notes: `ai/flows/checkout/2026-04-25/run.md`
4. Generate or update the Playwright spec under the repo's existing E2E test directory. If none exists, prefer `tests/e2e/<flow>.spec.ts`.
5. Keep the test aligned to the flow, but do not duplicate low-value implementation details.
6. Run the specific Playwright test first, then the broader E2E command if the repo has one.
7. Update the flow's `## Evidence` section with the latest screenshot folder.
8. Prepare the PR package:
   - Include the flow markdown, Playwright spec, run notes, and evidence screenshots.
   - Summarize the verified user flow and screenshot folder in the PR body.
   - If GitHub tooling is available and the user wants a PR, create the branch, push, and open the PR with the screenshots referenced.
   - If screenshots cannot be embedded directly, link the committed evidence folder and list the key screenshot filenames.

If the project lacks `@playwright/test`, do not claim the spec ran. Add the missing test dependency with user approval, then run the generated spec. If installation is blocked, verify the same flow with the available browser driver and clearly report that the generated spec still needs the project test runner.

For static demo apps, add a minimal `package.json`, `playwright.config.ts`, and local static server when the user asks for runnable Playwright verification. Keep this project setup small and avoid introducing an app framework just to serve HTML.

## References

- Read `references/flow-schema.md` when creating or updating markdown flows.
- Read `references/playwright-finalization.md` before generating E2E tests.
- Run `node scripts/validate-flow.mjs <flow.md>` after creating or editing a flow file.
