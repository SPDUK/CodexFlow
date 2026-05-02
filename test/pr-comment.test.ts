import * as assert from "node:assert/strict";
import { test } from "node:test";
import { buildEvidenceSummary } from "../src/evidence/summary.js";
import { formatPrComment } from "../src/github/pr-comment.js";

test("formats a PR comment with screenshots and error counts", () => {
  const summary = buildEvidenceSummary({
    flow: "settings",
    userRequest: "capture settings evidence",
    executionPath: "browser-use:browser plus GitHub connector",
    status: "pass",
    screenshots: ["screenshots/settings.png"],
    consoleErrorCount: 0,
    serverErrorCount: 1,
  });
  const body = formatPrComment(summary);
  assert.match(body, /Codex Flow Verification/);
  assert.match(body, /screenshots\/settings.png/);
  assert.match(body, /Execution path/);
  assert.match(body, /Server errors: 1/);
});
