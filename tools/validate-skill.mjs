#!/usr/bin/env node

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join, normalize } from "node:path";
import YAML from "yaml";

const allowedFrontmatterKeys = new Set(["name", "description", "license", "allowed-tools", "metadata"]);
const forbiddenSkillFiles = new Set(["README.md", "INSTALLATION_GUIDE.md", "QUICK_REFERENCE.md", "CHANGELOG.md"]);
const maxSkillBodyLines = 500;
const maxSkillNameLength = 64;
const maxDescriptionLength = 1024;

function fail(message) {
  throw new Error(message);
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) fail("SKILL.md must start with YAML frontmatter.");
  return {
    frontmatter: YAML.parse(match[1]),
    body: text.slice(match[0].length),
  };
}

function assertHyphenCaseSkillName(name) {
  if (!/^[a-z0-9-]+$/.test(name)) fail(`Skill name must be hyphen-case: ${name}`);
  if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) {
    fail(`Skill name cannot start/end with hyphen or contain consecutive hyphens: ${name}`);
  }
  if (name.length > maxSkillNameLength) {
    fail(`Skill name is too long: ${name.length} characters`);
  }
}

function collectReferencedSkillFiles(text) {
  const refs = new Set();
  const pattern = /\b(?:references|scripts|assets)\/[A-Za-z0-9._/-]+/g;
  for (const match of text.matchAll(pattern)) {
    refs.add(match[0].replace(/[),.;:]+$/, ""));
  }
  return refs;
}

async function validateSkill(skillDir) {
  const skillPath = join(skillDir, "SKILL.md");
  const openaiPath = join(skillDir, "agents", "openai.yaml");

  if (!existsSync(skillDir)) fail(`Missing skill directory: ${skillDir}`);
  if (!existsSync(skillPath)) fail(`Missing file: ${skillPath}`);
  if (!existsSync(openaiPath)) fail(`Missing file: ${openaiPath}`);

  for (const entry of await readdir(skillDir)) {
    if (forbiddenSkillFiles.has(entry)) {
      fail(`Do not include auxiliary docs inside the skill package: ${entry}`);
    }
  }

  const skillText = await readFile(skillPath, "utf8");
  const { frontmatter, body } = parseFrontmatter(skillText);
  if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
    fail("SKILL.md frontmatter must be a YAML object.");
  }

  for (const key of Object.keys(frontmatter)) {
    if (!allowedFrontmatterKeys.has(key)) {
      fail(`Unexpected SKILL.md frontmatter key: ${key}`);
    }
  }

  if (typeof frontmatter.name !== "string" || !frontmatter.name.trim()) {
    fail("SKILL.md frontmatter must include a non-empty string name.");
  }
  const name = frontmatter.name.trim();
  assertHyphenCaseSkillName(name);

  if (typeof frontmatter.description !== "string" || !frontmatter.description.trim()) {
    fail("SKILL.md frontmatter must include a non-empty string description.");
  }
  const description = frontmatter.description.trim();
  if (description.length > maxDescriptionLength) {
    fail(`Skill description is too long: ${description.length} characters`);
  }
  if (description.includes("<") || description.includes(">")) {
    fail("Skill description cannot contain angle brackets.");
  }

  if (!body.trim()) fail("SKILL.md body cannot be empty.");
  const bodyLines = body.split(/\r?\n/).length;
  if (bodyLines > maxSkillBodyLines) {
    fail(`SKILL.md body is too long: ${bodyLines} lines; keep it under ${maxSkillBodyLines}.`);
  }

  const openai = YAML.parse(await readFile(openaiPath, "utf8"));
  if (!openai?.interface || typeof openai.interface !== "object") {
    fail("agents/openai.yaml must include an interface object.");
  }
  const { display_name: displayName, short_description: shortDescription, default_prompt: defaultPrompt } = openai.interface;
  if (typeof displayName !== "string" || !displayName.trim()) {
    fail("agents/openai.yaml interface.display_name must be a non-empty string.");
  }
  if (typeof shortDescription !== "string" || shortDescription.length < 25 || shortDescription.length > 64) {
    fail("agents/openai.yaml interface.short_description must be 25-64 characters.");
  }
  if (typeof defaultPrompt !== "string" || !defaultPrompt.includes(`$${name}`)) {
    fail(`agents/openai.yaml interface.default_prompt must mention $${name}.`);
  }

  for (const ref of collectReferencedSkillFiles(skillText)) {
    const absoluteRef = normalize(join(skillDir, ref));
    if (dirname(absoluteRef).startsWith(normalize(skillDir)) && !existsSync(absoluteRef)) {
      fail(`SKILL.md references missing file: ${ref}`);
    }
  }

  if (/validate_flow\.py|quick_validate\.py|PyYAML|\bpython\b/i.test(skillText)) {
    fail("Skill package should use Node validation references, not Python validation references.");
  }

  return { name, path: skillDir };
}

async function main() {
  const skillDir = process.argv[2];
  if (!skillDir || process.argv.length !== 3) {
    console.error("Usage: node tools/validate-skill.mjs <skill-directory>");
    return 2;
  }

  try {
    const result = await validateSkill(skillDir);
    console.log(`OK: ${result.path} (${result.name})`);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 1;
  }
}

if (basename(process.argv[1] ?? "") === "validate-skill.mjs") {
  process.exitCode = await main();
}

export { validateSkill };
