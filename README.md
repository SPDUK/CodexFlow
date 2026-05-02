<p align="center">
  <img src="docs/assets/flowie-placeholder.svg" alt="Flowie mascot placeholder" width="720">
</p>

<h1 align="center">Codex Flow</h1>

<p align="center">
  Browser-verified product flows for Codex.
</p>

<p align="center">
  <a href="https://github.com/SPDUK/CodexFlow/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/SPDUK/CodexFlow/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Codex Skill" src="https://img.shields.io/badge/Codex%20Skill-codex--flow-54B68A">
  <img alt="Node.js" src="https://img.shields.io/badge/runtime-Node.js-43853D">
  <img alt="Playwright" src="https://img.shields.io/badge/verified%20with-Playwright-2EAD33">
  <img alt="Install Channel" src="https://img.shields.io/badge/install-latest%20main-blue">
</p>

Codex Flow is a Codex skill that helps Codex understand, run, document, and preserve important app workflows.

Use it when you want Codex to verify real browser flows like checkout, onboarding, login, settings changes, or any multi-step product journey. Codex Flow keeps those flows readable as markdown, captures evidence, and can optionally turn stable flows into Playwright E2E tests.

## Install

### Option A: Install From Codex

1. Open Codex.
2. Start a new chat.
3. Copy and paste this exact message:

```text
Install this Codex skill from GitHub:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

4. Wait for Codex to finish installing it.
5. Restart Codex.

After restart, test that it works by opening a Codex chat inside your app repo and pasting:

```text
Use $codex-flow to verify and document the checkout flow in this app.
```

### Option B: Install From Your Terminal

Use this if you want to install without asking Codex to run the installer.

PowerShell:

```powershell
$repo = Join-Path $env:TEMP "codex-flow-install"
$skills = Join-Path $env:USERPROFILE ".codex\skills"
$dest = Join-Path $skills "codex-flow"
if (Test-Path $dest) { throw "codex-flow is already installed at $dest" }
Remove-Item -Recurse -Force $repo -ErrorAction SilentlyContinue
git clone --depth 1 --filter=blob:none --sparse https://github.com/SPDUK/CodexFlow.git $repo
git -C $repo sparse-checkout set .agents/skills/codex-flow
New-Item -ItemType Directory -Force $skills | Out-Null
Copy-Item -Recurse -LiteralPath (Join-Path $repo ".agents\skills\codex-flow") -Destination $dest
Remove-Item -Recurse -Force $repo
```

Bash:

```bash
repo="$(mktemp -d)"
skills="${CODEX_HOME:-$HOME/.codex}/skills"
dest="$skills/codex-flow"
test ! -e "$dest" || { echo "codex-flow is already installed at $dest"; exit 1; }
git clone --depth 1 --filter=blob:none --sparse https://github.com/SPDUK/CodexFlow.git "$repo"
git -C "$repo" sparse-checkout set .agents/skills/codex-flow
mkdir -p "$skills"
cp -R "$repo/.agents/skills/codex-flow" "$dest"
rm -rf "$repo"
```

Then restart Codex.

## Update

To update Codex Flow to the latest version from `main`, reinstall the skill folder.

### Option A: Update From Codex

1. Open Codex.
2. Start a new chat.
3. Copy and paste this exact message:

```text
Update my installed codex-flow skill from GitHub.

Remove the existing local skill folder at ~/.codex/skills/codex-flow if it exists, then install the latest version from:
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

4. Wait for Codex to finish.
5. Restart Codex.

### Option B: Update From Your Terminal

PowerShell:

```powershell
$repo = Join-Path $env:TEMP "codex-flow-install"
$skills = Join-Path $env:USERPROFILE ".codex\skills"
$dest = Join-Path $skills "codex-flow"
Remove-Item -Recurse -Force $repo -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $dest -ErrorAction SilentlyContinue
git clone --depth 1 --filter=blob:none --sparse https://github.com/SPDUK/CodexFlow.git $repo
git -C $repo sparse-checkout set .agents/skills/codex-flow
New-Item -ItemType Directory -Force $skills | Out-Null
Copy-Item -Recurse -LiteralPath (Join-Path $repo ".agents\skills\codex-flow") -Destination $dest
Remove-Item -Recurse -Force $repo
```

Bash:

```bash
repo="$(mktemp -d)"
skills="${CODEX_HOME:-$HOME/.codex}/skills"
dest="$skills/codex-flow"
rm -rf "$dest"
git clone --depth 1 --filter=blob:none --sparse https://github.com/SPDUK/CodexFlow.git "$repo"
git -C "$repo" sparse-checkout set .agents/skills/codex-flow
mkdir -p "$skills"
cp -R "$repo/.agents/skills/codex-flow" "$dest"
rm -rf "$repo"
```

Then restart Codex.

## Distribution

Codex Flow is currently distributed as a GitHub-installable Codex skill. The public latest install source is:

```text
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

At the moment, use the GitHub URL as the install channel. Codex has a plugins library in the app, and OpenAI maintains curated skill sources, but there is no public third-party Codex skill marketplace submission flow documented here yet.

## What It Does

Codex Flow gives Codex a repeatable workflow for product QA:

1. Find or create flow docs under `ai/flows/`.
2. Run the flow in a real browser.
3. Check visible user outcomes.
4. Capture evidence and notes.
5. Ask before creating Playwright E2E tests.

The goal is simple: make important user journeys easy to rerun, review, and preserve.

## Quick Start

In a Codex thread inside your app repo, ask:

```text
Use $codex-flow to create a verified flow for checkout.
```

Or run an existing flow:

```text
Use $codex-flow to run the checkout flow and update the evidence.
```

Or generate a stable E2E test after the flow works:

```text
Use $codex-flow to turn the verified checkout flow into a Playwright E2E test.
```

Codex Flow will ask before generating E2E coverage. It does not add Playwright tests by default during normal feature iteration.

## Expected App Layout

Codex Flow expects flow docs in your app repo:

```text
ai/
  flows/
    index.md
    checkout.md
  selectors/
  tests/
    generated/
```

If these folders do not exist, ask Codex Flow to create them:

```text
Use $codex-flow to set up flow docs for this app and create an initial checkout flow.
```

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

## Good Prompts

```text
Use $codex-flow to find the most important purchase flow and document it.
```

```text
Use $codex-flow to run all existing critical flows and tell me what broke.
```

```text
Use $codex-flow to update the onboarding flow after this UI change.
```

```text
Use $codex-flow to verify checkout, capture evidence, and ask me before creating an E2E test.
```

## What Gets Created

Depending on your request, Codex Flow may create or update:

- `ai/flows/index.md`
- `ai/flows/<flow-name>.md`
- `ai/flows/<flow-name>/<date>/run.md`
- `ai/flows/<flow-name>/<date>/*.png`
- `ai/tests/generated/<flow-name>.spec.ts`, only after you approve E2E finalization

## Selector Guidance

Codex Flow prefers stable selectors in this order:

1. `[data-testid]`
2. Accessible role, accessible name, or `aria-label`
3. Stable visible text
4. DOM structure only as a last resort

If your app does not have stable selectors, ask Codex to add `data-testid` attributes before generating long-term tests.

## Flowie Demo

Flowie is the example app and mascot for this project. The demo shows a storefront checkout flow with screenshots, mocked checkout logging, markdown flow docs, and a generated Playwright test.

Demo files live in:

```text
demo/flowie/
```

You do not need the demo to install or use the skill.

## Troubleshooting

If `$codex-flow` is not available after install:

1. Restart Codex.
2. Confirm the install command used this exact URL:

```text
https://github.com/SPDUK/CodexFlow/tree/main/.agents/skills/codex-flow
```

3. Ask Codex:

```text
What skills are currently installed?
```

If a flow keeps failing, ask:

```text
Use $codex-flow to inspect the failing step, prefer stable selectors, and update the flow only if the UI changed.
```

## For Contributors

Everything below is for people changing this repository, not for users installing the skill.

### Repository Layout

```text
.agents/
  skills/
    codex-flow/
      SKILL.md
      agents/openai.yaml
      references/
      scripts/
demo/
  flowie/
docs/
  adr/
  RELEASE.md
tools/
  tests/
  install-smoke-test.mjs
  validate-flows.mjs
  validate-skill.mjs
```

### Development Setup

Install all repository and demo dependencies:

```bash
npm install
```

Run every production gate:

```bash
npm test
```

Run individual gates:

```bash
npm run validate:skill
npm run validate:flows
npm run validate:install
npm run test:validators
npm run test:demo
```

Run the demo app:

```bash
cd demo/flowie
npm run start
```

Open:

```text
http://127.0.0.1:4173/index.html
```

### Contribution Rules

1. Keep the installable skill under `.agents/skills/codex-flow/`.
2. Keep demo-only files under `demo/flowie/`.
3. Keep `SKILL.md` concise; move optional detail into `references/`.
4. Update `agents/openai.yaml` when the skill purpose or default prompt changes.
5. Add or update validator tests when validation behavior changes.
6. Run `npm test` before opening a PR.
7. Do not commit `node_modules/`, `test-results/`, or `playwright-report/`.

### Main Branch Install Channel

The public install command points at `main`. Development should happen on branches and merge only after CI passes.

See `docs/RELEASE.md` and `docs/adr/0004-main-branch-install-channel.md` for the release workflow.
