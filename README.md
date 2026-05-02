<p align="center">
  <img src="docs/assets/flowie-placeholder.svg" alt="Flowie puppy mascot placeholder" width="720">
</p>

<h1 align="center">Codex Flow</h1>

<p align="center">
  Codex-native browser evidence, flow docs, logs, and PR proof.
</p>

<p align="center">
  <a href="https://github.com/SPDUK/CodexFlow/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/SPDUK/CodexFlow/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Codex Skill" src="https://img.shields.io/badge/Codex%20Skill-codex--flow-54B68A">
  <img alt="Codex Native" src="https://img.shields.io/badge/optimized%20for-Codex-111827">
</p>

Codex Flow is a Codex-only skill for verifying product flows in real browsers, keeping flow docs readable, capturing evidence, and preparing PR-ready proof.

It is intentionally not a separate browser runner. Codex Flow coordinates Codex's existing skills and built-ins: browser controls, terminal execution, GitHub integration, and the consuming repo's own commands.

## Install

Open Codex and paste:

```text
Use $skill-installer to install:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

Restart Codex after installation.

Then try:

```text
Use $codex-flow to verify and document the checkout flow in this app.
```

## Update

After this version is installed, updates should be Codex-native:

```text
Update my installed $codex-flow skill.
```

Codex Flow stores its install source in skill metadata, so Codex can reinstall from the right source without asking the user to find the GitHub repo again. If an older installed copy does not have metadata yet, use the install URL above once.

## Codex-Native Matrix

| Capability | Codex skill or built-in | Codex-native? | What Codex Flow achieves | Non-native or fallback path |
| --- | --- | --- | --- | --- |
| Install and update | `$skill-installer` | Yes | Installs and refreshes Codex Flow from `metadata.source_url` inside Codex. | None for normal users. Older installs may need the URL once. |
| Browser control | `browser-use:browser` | Yes | Drives local app flows, clicks, typing, page inspection, and screenshots when supported. | No separate Codex Flow browser runner. |
| Repo commands | Codex terminal | Yes | Starts local apps and runs the repo's own checks or test scripts. | Commands may need approval when sandboxed. |
| PR and repo context | `github:github` | Yes | Reads PR, issue, branch, and repository context before preparing proof. | Local `git` only for basic branch/commit fallback. |
| Publish proof work | `github:yeet` | Yes | Helps branch, commit, push, and open PRs when explicitly requested. | Use only after user asks to publish. |
| Review feedback | `github:gh-address-comments` | Yes | Connects flow evidence to unresolved PR review comments. | Only relevant when acting on review threads. |
| CI failures | `github:gh-fix-ci` | Yes | Correlates broken flows with GitHub Actions or PR check failures. | Requires GitHub CI context. |
| Current Codex guidance | `openai-docs` | Yes | Verifies current Codex/OpenAI behavior when install/update guidance changes. | Official-doc lookup only, not app verification. |
| PR comment fallback | `gh` CLI | No, fallback | Posts proof only when GitHub connector/plugin is unavailable. | Prefer GitHub connector/plugin first. |
| Flow validation | Codex Flow script in the skill | Skill-local helper | Validates markdown flow shape after Codex edits flow docs. | Does not execute browser flows. |

## What Can Be Achieved Fully In Codex

| Goal | Fully Codex-native? | How it works | Notes |
| --- | --- | --- | --- |
| Install Codex Flow | Yes | `$skill-installer` installs the GitHub skill folder. | User pastes one Codex prompt. |
| Update Codex Flow | Yes | Codex reads `metadata.source_url` and refreshes the installed skill. | Older installs may need the URL once. |
| Explore a local UI flow | Yes | `browser-use:browser` drives and inspects the app. | Use local targets, not internet browsing. |
| Capture screenshots | Yes when browser tool exposes screenshots | Codex browser captures supported visual evidence. | Store only actual produced files. |
| Monitor server logs | Yes | Codex terminal starts or watches the repo's own server command. | Redact secrets before saving evidence. |
| Prepare PR proof text | Yes | Codex Flow formats evidence and GitHub connector posts or references it. | Prefer connector/plugin over `gh`. |
| Post proof to PR | Yes with GitHub connector | GitHub connector/plugin handles PR context and comments. | `gh` is fallback only. |
| Generate long-term E2E tests | Not by default | Codex writes tests only after explicit user approval. | Use the repo's existing test stack. |
| Add new browser tooling | Not automatic | Ask the user first. | Avoid dependency surprises. |

## Good Prompts

```text
Use $codex-flow to verify checkout and update the flow docs.
```

```text
Use $codex-flow to capture screenshot evidence showing this feature and post it to the PR.
```

```text
Use $codex-flow to capture screenshots, monitor logs, and tell me what broke.
```

```text
Use $codex-flow to turn the verified checkout flow into the repo's existing E2E test format.
```

## Evidence System

Evidence runs live beside flow docs:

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

Codex Flow captures what active Codex capabilities or existing repo tools support. It should never claim a screenshot, console log, server log, or network log exists unless that artifact was actually produced.

`run.md` is human-readable. `evidence.json` is machine-readable and powers PR comments and viewers.

Evidence can include:

- Screenshots when available.
- Browser console logs and browser error logs when exposed by the active browser capability.
- Server logs from the repo's own server process.
- Network summaries and failed requests when exposed by the active browser or repo tooling.
- DOM or accessibility snapshots when available.
- Environment manifest.
- Artifact sizes and paths.
- Flow drift notes.
- Redacted logs with secrets removed.

## Flow Format

Each flow is plain markdown:

```markdown
# Flow: checkout

## Purpose
Buy a product from a clean state.

## Preconditions
- User is logged out.

## Steps
1. Navigate to `/shop`.
2. Click `[data-testid="add-to-cart"]`.
3. Click `[data-testid="checkout"]`.

## Assertions
- URL contains `/checkout/success`.
- `[data-testid="order-confirmation"]` is visible.

## Evidence
- Latest run: `./checkout/2026-05-01/`

## Recovery
- If an element is missing, inspect the page and prefer a stable selector.
```

Selector preference:

1. `[data-testid]`
2. Accessible role/name or `aria-label`
3. Stable visible text
4. DOM structure only as a last resort

## What Gets Created

Depending on your request, Codex Flow may create or update:

- `ai/flows/index.md`
- `ai/flows/<flow-name>.md`
- `ai/flows/<flow-name>/<timestamp>/run.md`
- `ai/flows/<flow-name>/<timestamp>/evidence.json`
- `ai/flows/<flow-name>/<timestamp>/viewer.html`
- `ai/flows/<flow-name>/<timestamp>/screenshots/*`, when screenshots are actually captured
- Repo E2E files only after explicit test finalization approval

## Flowie Demo

Flowie is the example app and puppy mascot for this project. The demo shows a puppy treat checkout flow with screenshots, mocked checkout logging, markdown flow docs, and a generated repo E2E test.

Demo files live in `demo/flowie/`.

## For Contributors

This repo is TypeScript-first for new implementation code. Keep implementation functional-style: pure functions, explicit data objects, discriminated unions where useful, and side effects at module edges. Avoid OOP/class-heavy architecture.

Repository layout:

```text
.agents/skills/codex-flow/  # installable Codex skill
src/                        # TypeScript helper modules for evidence and capability metadata
test/                       # TypeScript tests compiled into dist
tools/                      # repository validators
demo/flowie/                # demo app and flow fixtures
```

Contributor-only checks use the package scripts in `package.json`.

## Release Notes

Codex-native install and update are the product path. Keep `main` releasable and keep CI green before merging install-channel changes.
