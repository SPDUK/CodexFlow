#!/usr/bin/env node

import { existsSync } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import { basename, dirname, join, normalize } from "node:path";

const requiredHeadings = [
  /^# Flow: .+$/,
  /^## Purpose$/,
  /^## Preconditions$/,
  /^## Steps$/,
  /^## Assertions$/,
  /^## Evidence$/,
  /^## Recovery$/,
];
const allowedStepVerbs = ["Navigate to", "Click", "Type", "Select", "Upload", "Wait for", "Assert"];
const secretPatterns = [
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  /\bghp_[A-Za-z0-9_]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(password|token|secret|api[_-]?key)\s*[:=]\s*["'][^{}"']+["']/i,
];

function fail(message) {
  throw new Error(message);
}

function section(text, startHeading, endHeading) {
  return text.match(new RegExp(`^${startHeading}$([\\s\\S]*?)^${endHeading}$`, "m"))?.[1] ?? "";
}

async function listDirectMarkdownFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => join(dir, entry.name))
    .sort();
}

function validateHeadingOrder(lines, flowPath) {
  const positions = [];
  for (const heading of requiredHeadings) {
    const index = lines.findIndex((line) => heading.test(line));
    if (index === -1) fail(`${flowPath}: missing heading matching ${heading}`);
    positions.push(index);
  }
  const sorted = [...positions].sort((a, b) => a - b);
  if (positions.some((position, index) => position !== sorted[index])) {
    fail(`${flowPath}: required headings are out of order.`);
  }
}

function validateSteps(text, flowPath) {
  const steps = section(text, "## Steps", "## Assertions");
  const stepLines = steps.match(/^\d+\.\s+\S.*$/gm) ?? [];
  if (!stepLines.length) fail(`${flowPath}: steps must include at least one numbered step.`);

  for (const line of stepLines) {
    const stepText = line.replace(/^\d+\.\s+/, "");
    if (!allowedStepVerbs.some((verb) => stepText.startsWith(verb))) {
      fail(`${flowPath}: unsupported step verb in "${line}". Allowed verbs: ${allowedStepVerbs.join(", ")}.`);
    }
  }
}

async function validateEvidence(text, flowPath) {
  const evidence = section(text, "## Evidence", "## Recovery");
  const latestRun = evidence.match(/Latest run:\s+`([^`]+)`/)?.[1];
  if (!latestRun) fail(`${flowPath}: Evidence must include "- Latest run: \`./folder/date/\`".`);

  const evidencePath = normalize(join(dirname(flowPath), latestRun));
  if (!evidencePath.startsWith(normalize(dirname(flowPath)))) {
    fail(`${flowPath}: evidence path must stay inside the flow directory.`);
  }
  if (!existsSync(evidencePath) || !(await stat(evidencePath)).isDirectory()) {
    fail(`${flowPath}: evidence folder is missing: ${latestRun}`);
  }

  const runPath = join(evidencePath, "run.md");
  if (!existsSync(runPath)) fail(`${flowPath}: evidence folder must include run.md.`);

  const runText = await readFile(runPath, "utf8");
  for (const field of ["Date", "URL", "Tool", "Status"]) {
    if (!new RegExp(`^- ${field}:\\s+\\S`, "m").test(runText)) {
      fail(`${runPath}: missing run metadata field: ${field}`);
    }
  }
}

async function validateFlowFile(flowPath) {
  const text = await readFile(flowPath, "utf8");
  const lines = text.split(/\r?\n/);

  validateHeadingOrder(lines, flowPath);
  validateSteps(text, flowPath);

  const assertions = section(text, "## Assertions", "## Evidence");
  if (!/^-\s+\S/m.test(assertions)) fail(`${flowPath}: assertions must include at least one bullet.`);

  for (const pattern of secretPatterns) {
    if (pattern.test(text)) fail(`${flowPath}: contains secret-looking content.`);
  }

  await validateEvidence(text, flowPath);
}

async function validateIndex(flowsDir, flowFiles) {
  const indexPath = join(flowsDir, "index.md");
  if (!existsSync(indexPath)) fail(`${flowsDir}: missing index.md.`);

  const indexText = await readFile(indexPath, "utf8");
  const referencedFiles = [...indexText.matchAll(/`([^`]+\.md)`/g)].map((match) => match[1]);
  if (!referencedFiles.length) fail(`${indexPath}: must reference at least one flow markdown file in backticks.`);

  const flowNames = new Set(flowFiles.map((file) => basename(file)));
  for (const reference of referencedFiles) {
    if (reference.includes("<") || reference.includes(">")) {
      fail(`${indexPath}: placeholder references are not allowed: ${reference}`);
    }
    if (reference === "index.md") continue;
    if (!flowNames.has(reference)) fail(`${indexPath}: references missing flow file: ${reference}`);
  }
}

async function validateFlows(flowsDir) {
  if (!existsSync(flowsDir)) fail(`Missing flows directory: ${flowsDir}`);
  const markdownFiles = await listDirectMarkdownFiles(flowsDir);
  const flowFiles = markdownFiles.filter((file) => basename(file) !== "index.md");
  if (!flowFiles.length) fail(`${flowsDir}: no flow markdown files found.`);

  await validateIndex(flowsDir, flowFiles);
  for (const flowFile of flowFiles) {
    await validateFlowFile(flowFile);
  }

  return { count: flowFiles.length, path: flowsDir };
}

async function main() {
  const flowsDir = process.argv[2];
  if (!flowsDir || process.argv.length !== 3) {
    console.error("Usage: node tools/validate-flows.mjs <flows-directory>");
    return 2;
  }

  try {
    const result = await validateFlows(flowsDir);
    console.log(`OK: ${result.path} (${result.count} flow${result.count === 1 ? "" : "s"})`);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 1;
  }
}

if (basename(process.argv[1] ?? "") === "validate-flows.mjs") {
  process.exitCode = await main();
}

export { validateFlowFile, validateFlows };
