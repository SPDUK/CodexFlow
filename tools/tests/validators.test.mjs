import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";

import { validateFlows } from "../validate-flows.mjs";
import { validateSkill } from "../validate-skill.mjs";

async function tempDir(name) {
  return mkdtemp(join(tmpdir(), `${name}-`));
}

async function createValidSkill(overrides = {}) {
  const root = await tempDir("codex-flow-skill");
  const skill = join(root, "codex-flow");
  await mkdir(join(skill, "agents"), { recursive: true });
  await mkdir(join(skill, "references"), { recursive: true });
  await mkdir(join(skill, "scripts"), { recursive: true });

  const name = overrides.name ?? "codex-flow";
  const defaultPrompt = overrides.defaultPrompt ?? `Use $${name} to verify this flow.`;

  await writeFile(
    join(skill, "SKILL.md"),
    [
      "---",
      `name: ${name}`,
      "description: Build, verify, document, and optionally convert product UI flows into Playwright E2E tests.",
      "---",
      "",
      "# Codex Flow",
      "",
      "Read `references/flow-schema.md` and run `node scripts/validate-flow.mjs <flow.md>`.",
      "",
    ].join("\n"),
    "utf8",
  );
  await writeFile(
    join(skill, "agents", "openai.yaml"),
    [
      "interface:",
      '  display_name: "Codex Flow"',
      '  short_description: "Browser-verified flows and optional E2E tests"',
      `  default_prompt: "${defaultPrompt}"`,
      "",
    ].join("\n"),
    "utf8",
  );
  await writeFile(join(skill, "references", "flow-schema.md"), "# Flow Schema\n", "utf8");
  await writeFile(join(skill, "scripts", "validate-flow.mjs"), "#!/usr/bin/env node\n", "utf8");

  return skill;
}

async function createValidFlows(overrides = {}) {
  const flows = await tempDir("codex-flow-flows");
  const evidenceDir = join(flows, "checkout", "2026-04-26");
  await mkdir(evidenceDir, { recursive: true });

  await writeFile(
    join(flows, "index.md"),
    "# App Flows\n\n- `checkout.md` - checkout smoke flow.\n",
    "utf8",
  );
  await writeFile(
    join(evidenceDir, "run.md"),
    [
      "# Checkout Run",
      "",
      "- Date: 2026-04-26",
      "- URL: http://127.0.0.1:4173/index.html",
      "- Tool: Playwright E2E",
      "- Status: pass",
      "",
    ].join("\n"),
    "utf8",
  );

  const step = overrides.step ?? "1. Navigate to `/checkout`.";
  const assertion = overrides.assertion ?? "- URL contains `/checkout`.";
  const extra = overrides.extra ?? "";
  await writeFile(
    join(flows, "checkout.md"),
    [
      "# Flow: checkout",
      "",
      "## Purpose",
      "Verify checkout.",
      "",
      "## Preconditions",
      "- User is logged out.",
      "",
      "## Steps",
      step,
      "",
      "## Assertions",
      assertion,
      extra,
      "",
      "## Evidence",
      "- Latest run: `./checkout/2026-04-26/`",
      "",
      "## Recovery",
      "- Restart from a clean state.",
      "",
    ].join("\n"),
    "utf8",
  );

  return flows;
}

test("validates the real codex-flow skill package", async () => {
  const result = await validateSkill(".agents/skills/codex-flow");
  assert.equal(result.name, "codex-flow");
});

test("rejects a skill whose default prompt does not mention the skill", async () => {
  const skill = await createValidSkill({ defaultPrompt: "Verify this flow." });
  await assert.rejects(() => validateSkill(skill), /default_prompt must mention \$codex-flow/);
});

test("validates a well-formed flow directory", async () => {
  const flows = await createValidFlows();
  const result = await validateFlows(flows);
  assert.equal(result.count, 1);
});

test("rejects unsupported flow step verbs", async () => {
  const flows = await createValidFlows({ step: "1. Smash `[data-testid=\"checkout\"]`." });
  await assert.rejects(() => validateFlows(flows), /unsupported step verb/);
});

test("rejects secret-looking flow content", async () => {
  const flows = await createValidFlows({ extra: '- token = "ghp_123456789012345678901234".' });
  await assert.rejects(() => validateFlows(flows), /secret-looking content/);
});

test("rejects flow indexes that reference missing files", async () => {
  const flows = await createValidFlows();
  await writeFile(join(flows, "index.md"), "# App Flows\n\n- `missing.md` - missing flow.\n", "utf8");
  await assert.rejects(() => validateFlows(flows), /references missing flow file/);
});
