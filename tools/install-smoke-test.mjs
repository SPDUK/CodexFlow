#!/usr/bin/env node

import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { validateSkill } from "./validate-skill.mjs";

function fail(message) {
  throw new Error(message);
}

async function installSmokeTest(skillDir) {
  if (!existsSync(skillDir)) fail(`Missing skill directory: ${skillDir}`);

  const tempRoot = await mkdtemp(join(tmpdir(), "codex-flow-install-"));
  const skillsRoot = join(tempRoot, ".codex", "skills");
  const installedSkill = join(skillsRoot, "codex-flow");

  try {
    await mkdir(skillsRoot, { recursive: true });
    await cp(skillDir, installedSkill, { recursive: true, errorOnExist: true });

    for (const requiredPath of [
      "SKILL.md",
      "agents/openai.yaml",
      "references/flow-schema.md",
      "references/evidence-system.md",
      "references/playwright-finalization.md",
      "scripts/validate-flow.mjs",
    ]) {
      const absolutePath = join(installedSkill, requiredPath);
      if (!existsSync(absolutePath)) fail(`Installed skill is missing ${requiredPath}`);
    }

    await validateSkill(installedSkill);

    const validation = spawnSync(
      process.execPath,
      [join(installedSkill, "scripts", "validate-flow.mjs"), "demo/flowie/ai/flows/flowie-treat-checkout.md"],
      { cwd: process.cwd(), encoding: "utf8" },
    );
    if (validation.status !== 0) {
      fail(`Installed validate-flow.mjs failed:\n${validation.stdout}${validation.stderr}`);
    }

    return { installedSkill };
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

async function main() {
  const skillDir = process.argv[2];
  if (!skillDir || process.argv.length !== 3) {
    console.error("Usage: node tools/install-smoke-test.mjs <skill-directory>");
    return 2;
  }

  try {
    await installSmokeTest(skillDir);
    console.log(`OK: install smoke test passed for ${skillDir}`);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 1;
  }
}

if (import.meta.url === `file:///${process.argv[1]?.replaceAll("\\", "/")}`) {
  process.exitCode = await main();
}

export { installSmokeTest };
