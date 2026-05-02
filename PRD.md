# Codex Flow

## TL;DR
A single Codex skill that:
- Uses Codex’s native browser/computer-use to execute flows
- Stores flows as human-readable markdown
- Auto-generates and updates flows through usage
- Optionally syncs flows to Playwright tests for verification
- Acts as a QA engineer + documentation system

---

## Goals

### Primary
- Create a **single source of truth** for app flows
- Enable Codex to **execute complex multi-step UI workflows reliably**
- Keep flows **human-readable + version controlled**
- Minimise manual maintenance

### Secondary
- Generate Playwright tests from flows
- Detect flow drift and update automatically
- Provide QA-style validation of flows

---

## Non-Goals
- Replacing Codex browser execution (we use it directly)
- Building a full test runner from scratch
- Perfect selector healing (best-effort only)

---

## Core Principles

1. **Codex-first execution**
   - Always prefer native browser/computer-use over external tooling

2. **Markdown = Source of Truth**
   - Product flows live in the consuming app's `/ai/flows/*.md`
   - This repo's demo flows live in `/demo/flowie/ai/flows/*.md`

3. **Single Skill Architecture**
   - One skill orchestrates everything (no skill explosion)

4. **Deterministic Structure**
   - All flows follow strict schema

5. **Human + Machine Readable**
   - QA engineer can read it
   - Codex can execute it

---

## User Stories

### Developer
- “Run checkout flow”
- “Update login flow after UI change”
- “Generate flows for onboarding”

### QA
- “Verify refund flow still works”
- “See all supported flows”
- “Run all critical flows”

### Agent (Codex)
- “Find correct flow from index”
- “Execute flow using browser”
- “Update flow if drift detected”

---

## Architecture

### Directory Structure

Packaged skill:

.agents/skills/codex-flow/
- SKILL.md
- references/
- scripts/

Flowie demo app:

demo/flowie/
- index.html
- package.json
- ai/flows/
- ai/selectors/
- ai/tests/generated/

Expected layout inside consuming apps:

/ai/flows/
- index.md
- login.md
- checkout.md
- onboarding.md

/ai/selectors/
- selectors.json

/ai/tests/
- generated/

---

## Flow File Format (STRICT)

Each flow MUST follow this schema:

# Flow: checkout

## Purpose
Buy a product from clean state

## Preconditions
- User logged out

## Steps
1. Navigate to `/login`
2. Type `{test_user.email}` into `[data-testid="email"]`
3. Type `{test_user.password}` into `[data-testid="password"]`
4. Click `[data-testid="login-button"]`
5. Navigate to `/products`
6. Click `[data-testid="product-{product_id}"]`
7. Click `[data-testid="add-to-cart"]`
8. Click `[data-testid="checkout"]`

## Assertions
- URL contains `/checkout/success`
- `[data-testid="order-confirmation"]` is visible

## Recovery
- If login fails → retry once
- If element missing → re-query DOM

---

## Index File

/ai/flows/index.md in the consuming app

- login.md — authentication flows
- checkout.md — purchase flow
- onboarding.md — first-time user flow

---

## Skill Behaviour

### Input Types

- "run checkout flow"
- "generate flows for app"
- "update checkout flow"
- "list flows"

---

### Execution Flow

1. Read `/ai/flows/index.md` in the consuming app, or `demo/flowie/ai/flows/index.md` when running the Flowie demo
2. Select best matching flow
3. Load corresponding `.md`
4. Execute steps using Codex browser
5. Validate assertions
6. If failure:
   - Attempt recovery
   - Update flow if UI changed

---

### Generation Flow

When asked to generate flows:

1. Explore app via browser
2. Identify key flows:
   - login
   - signup
   - checkout
3. Write `.md` files
4. Update `index.md`

---

### Update Flow

When drift detected:

1. Identify failing step
2. Re-observe DOM
3. Update selector/step
4. Save file

---

## Selector Strategy

Priority:

1. `[data-testid]` (REQUIRED)
2. aria-label
3. text match (fallback)
4. DOM structure (last resort)

Codex MUST:
- Prefer stable selectors
- Suggest adding `data-testid` if missing

---

## Optional: Playwright Sync

Each flow may generate:

/tests/e2e/checkout.spec.ts

Used for:
- CI validation
- Regression testing

---

## Success Metrics

- % flows successfully executed
- % flows auto-updated vs manual fixes
- Time to recover from UI change
- QA coverage (flows count)

---

## Risks

- UI changes breaking selectors
- Codex over-updating incorrectly
- Long flows failing mid-way

---

## Future Enhancements

- Visual snapshot validation
- Self-healing selectors
- Flow versioning + history
- Flow graph (dependencies between flows)
