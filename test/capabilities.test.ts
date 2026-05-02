import * as assert from "node:assert/strict";
import { test } from "node:test";
import { codexCapabilities, codexNativeCapabilities, nonNativeCapabilities } from "../src/codex/capabilities.js";

test("documents Codex-native capabilities first", () => {
  assert.ok(codexNativeCapabilities.some((capability) => capability.id === "browser-use:browser"));
  assert.ok(codexNativeCapabilities.some((capability) => capability.id === "skill-installer"));
  assert.ok(codexNativeCapabilities.some((capability) => capability.id === "github:github"));
});

test("marks repo E2E as repo-native rather than a Codex Flow runner", () => {
  const e2e = codexCapabilities.find((capability) => capability.id === "repo-e2e");
  assert.equal(e2e?.nativeLevel, "repo-native");
  assert.match(e2e?.limitation ?? "", /does not install or run its own independent browser session/);
});

test("keeps non-native capabilities explicit", () => {
  const nativeIds = new Set<string>(codexNativeCapabilities.map((capability) => capability.id));
  assert.ok(nonNativeCapabilities.every((capability) => !nativeIds.has(capability.id)));
});
