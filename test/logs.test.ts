import * as assert from "node:assert/strict";
import { test } from "node:test";
import { extractBrowserErrors, extractServerErrors } from "../src/logs/errors.js";
import { redactSecrets } from "../src/logs/redaction.js";

test("redacts common secret shapes", () => {
  const input = "token='abc123-secret'\nAuthorization: Bearer ghp_1234567890123456789012345";
  const redacted = redactSecrets(input);
  assert.match(redacted, /<redacted>/);
  assert.doesNotMatch(redacted, /abc123-secret/);
});

test("extracts server and browser errors", () => {
  assert.deepEqual(extractServerErrors("ready\nTypeError: nope\nall good"), ["TypeError: nope"]);
  assert.deepEqual(extractBrowserErrors("info\nFailed to load resource: net::ERR_FAILED"), ["Failed to load resource: net::ERR_FAILED"]);
});
