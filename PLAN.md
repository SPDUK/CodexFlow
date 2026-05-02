# Implementation Plan — Codex Flow Intelligence Skill

---

## Phase 1 — Foundation (1–2 days)

### 1. Create repo structure

- /.agents/skills/codex-flow/
- /demo/flowie/ai/flows/
- /demo/flowie/ai/selectors/
- /demo/flowie/ai/tests/

---

### 2. Create SKILL.md

Responsibilities:
- Route requests
- Load flows
- Execute via browser
- Update flows

---

### 3. Create initial flows

- login.md
- checkout.md

Manually define first versions

---

## Phase 2 — Execution Engine (2–3 days)

### 1. Flow parser (lightweight)

Codex reads markdown directly:
- No complex parser needed
- Just structured pattern recognition

---

### 2. Browser execution mapping

Map:
- "Navigate to" → browser.goto
- "Click" → click element
- "Type" → fill input

Use Codex native browser (NOT Playwright first)

---

### 3. Assertion handling

- URL checks
- Element visibility
- Text presence

---

## Phase 3 — Auto-Generation (2–4 days)

### 1. Prompt Codex:

"Explore this app and generate flows"

### 2. Output:
- login.md
- checkout.md
- index.md

---

### 3. Add refinement loop

- Run generated flow
- Fix failures
- Rewrite flow

---

## Phase 4 — Auto-Update (3–5 days)

### 1. Detect failure
- Missing element
- Assertion failure

### 2. Recovery
- Re-scan DOM
- Find closest match

### 3. Update flow file

---

## Phase 5 — Playwright Sync (Optional)

### 1. Generate test files

From flow → TS test

### 2. Run in CI

---

## Phase 6 — Hardening

- Enforce schema strictly
- Add validation step before saving flows
- Prevent destructive overwrites

---

## Key Design Decisions

### ✅ Use Codex browser first
Avoid:
- Playwright as primary executor
- Complex tooling

### ✅ Markdown over JSON
Readable
Versionable
Agent-friendly

### ✅ One skill only
Avoid:
- Skill sprawl
- Discovery issues

---

## Anti-Patterns to Avoid

- ❌ 1 skill per flow
- ❌ Storing flows in memory only
- ❌ Over-engineering parsers
- ❌ Ignoring selectors strategy

---

## Example Command Flow

User:
"Run checkout flow"

Codex:
1. Reads index.md
2. Finds checkout.md
3. Executes steps
4. Validates
5. Updates if needed

---

## End State

You get:

- AI QA engineer
- Living documentation
- Self-improving flow system
- Minimal manual maintenance
