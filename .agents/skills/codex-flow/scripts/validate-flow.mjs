#!/usr/bin/env node

import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const requiredHeadings = [
  /^# Flow: .+/,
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

function usage() {
  console.error("Usage: node validate-flow.mjs <flow.md>");
}

function findSection(text, startHeading, endHeading) {
  const pattern = new RegExp(`^${startHeading}$([\\s\\S]*?)^${endHeading}$`, "m");
  return text.match(pattern)?.[1] ?? "";
}

async function main() {
  const path = process.argv[2];

  if (!path || process.argv.length !== 3) {
    usage();
    return 2;
  }

  if (!existsSync(path)) {
    console.error(`Missing file: ${path}`);
    return 2;
  }

  const text = await readFile(path, "utf8");
  const lines = text.split(/\r?\n/);
  const positions = [];

  for (const heading of requiredHeadings) {
    const index = lines.findIndex((line) => heading.test(line));
    if (index === -1) {
      console.error(`Missing required heading matching: ${heading}`);
      return 1;
    }
    positions.push(index);
  }

  const sorted = [...positions].sort((a, b) => a - b);
  if (positions.some((position, index) => position !== sorted[index])) {
    console.error("Required headings are out of order.");
    return 1;
  }

  const steps = findSection(text, "## Steps", "## Assertions");
  const stepLines = steps.match(/^\d+\.\s+\S.*$/gm) ?? [];
  if (!stepLines.length) {
    console.error("Steps must include at least one numbered step.");
    return 1;
  }
  for (const line of stepLines) {
    const stepText = line.replace(/^\d+\.\s+/, "");
    if (!allowedStepVerbs.some((verb) => stepText.startsWith(verb))) {
      console.error(`Unsupported step verb in "${line}". Allowed verbs: ${allowedStepVerbs.join(", ")}.`);
      return 1;
    }
  }

  const assertions = findSection(text, "## Assertions", "## Evidence");
  if (!/^-\s+\S/m.test(assertions)) {
    console.error("Assertions must include at least one bullet.");
    return 1;
  }

  for (const pattern of secretPatterns) {
    if (pattern.test(text)) {
      console.error("Flow contains secret-looking content.");
      return 1;
    }
  }

  const evidence = findSection(text, "## Evidence", "## Recovery");
  const latestRun = evidence.match(/Latest run:\s+`([^`]+)`/)?.[1];
  if (!latestRun) {
    console.error('Evidence must include "- Latest run: `./folder/date/`".');
    return 1;
  }
  const evidencePath = normalize(join(dirname(path), latestRun));
  if (!evidencePath.startsWith(normalize(dirname(path)))) {
    console.error("Evidence path must stay inside the flow directory.");
    return 1;
  }
  if (!existsSync(evidencePath) || !(await stat(evidencePath)).isDirectory()) {
    console.error(`Evidence folder is missing: ${latestRun}`);
    return 1;
  }
  const runPath = join(evidencePath, "run.md");
  if (!existsSync(runPath)) {
    console.error("Evidence folder must include run.md.");
    return 1;
  }
  const runText = await readFile(runPath, "utf8");
  for (const field of ["Date", "URL", "Tool", "Status"]) {
    if (!new RegExp(`^- ${field}:\\s+\\S`, "m").test(runText)) {
      console.error(`run.md is missing metadata field: ${field}`);
      return 1;
    }
  }

  console.log(`OK: ${path}`);
  return 0;
}

process.exitCode = await main();
