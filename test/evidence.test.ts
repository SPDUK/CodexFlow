import * as assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { buildEvidenceSummary, buildRunMarkdown } from "../src/evidence/summary.js";
import { buildEvidenceViewer } from "../src/evidence/viewer.js";
import { writeEvidenceRun } from "../src/evidence/write.js";

test("builds markdown and viewer from evidence summary", () => {
  const summary = buildEvidenceSummary({ flow: "checkout", userRequest: "verify checkout", executionPath: "browser-use:browser", status: "pass" });
  assert.match(buildRunMarkdown(summary), /Flow: checkout/);
  assert.match(buildRunMarkdown(summary), /Execution path: browser-use:browser/);
  assert.match(buildEvidenceViewer(summary), /Codex Flow Evidence/);
});

test("writes evidence files and redacts logs", async () => {
  const root = await mkdtemp(join(tmpdir(), "codex-flow-evidence-"));
  await writeFile(join(root, "server.log"), "Error: bad\nsecret='do-not-keep'\n", "utf8");
  const summary = await writeEvidenceRun(root, { flow: "checkout", userRequest: "record", executionPath: "Codex browser" });
  assert.equal(summary.serverErrorCount, 1);
  const evidence = await readFile(join(root, "evidence.json"), "utf8");
  const serverLog = await readFile(join(root, "server.log"), "utf8");
  assert.match(evidence, /checkout/);
  assert.doesNotMatch(serverLog, /do-not-keep/);
});
