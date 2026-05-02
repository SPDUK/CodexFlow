export type CodexNativeLevel = "native" | "repo-native" | "fallback" | "not-used";

export type CodexCapability = {
  readonly id: string;
  readonly label: string;
  readonly source: string;
  readonly nativeLevel: CodexNativeLevel;
  readonly usedFor: readonly string[];
  readonly codexFlowRole: string;
  readonly limitation: string;
};

export const codexCapabilities = [
  {
    id: "skill-installer",
    label: "$skill-installer",
    source: "Codex system skill",
    nativeLevel: "native",
    usedFor: ["install", "update"],
    codexFlowRole: "Install or refresh the Codex Flow skill from metadata.source_url.",
    limitation: "If an old installed copy lacks source metadata, the user must provide the install URL once.",
  },
  {
    id: "browser-use:browser",
    label: "browser-use:browser",
    source: "Codex Browser Use plugin skill",
    nativeLevel: "native",
    usedFor: ["local browser verification", "clicks", "typing", "inspection", "screenshots"],
    codexFlowRole: "Primary way to drive, inspect, and screenshot local app flows inside Codex.",
    limitation: "Only claim screenshots that the active browser tool actually produced.",
  },
  {
    id: "codex-terminal",
    label: "Codex terminal",
    source: "Codex built-in execution environment",
    nativeLevel: "native",
    usedFor: ["repo scripts", "lint", "typecheck", "tests", "server logs"],
    codexFlowRole: "Run the app's own commands and monitor logs without Codex Flow owning a separate runner.",
    limitation: "Commands can be sandboxed or require approval for local servers/network.",
  },
  {
    id: "github:github",
    label: "github:github",
    source: "Codex GitHub plugin skill",
    nativeLevel: "native",
    usedFor: ["PR context", "issue context", "repository orientation"],
    codexFlowRole: "Find the PR or repo context before attaching flow proof.",
    limitation: "Falls back to local git or gh only when connector/plugin access is unavailable.",
  },
  {
    id: "github:yeet",
    label: "github:yeet",
    source: "Codex GitHub plugin skill",
    nativeLevel: "native",
    usedFor: ["branch", "commit", "push", "draft PR"],
    codexFlowRole: "Publish verified flow evidence when the user asks Codex to open a PR.",
    limitation: "Only use after the user requests publication.",
  },
  {
    id: "github:gh-address-comments",
    label: "github:gh-address-comments",
    source: "Codex GitHub plugin skill",
    nativeLevel: "native",
    usedFor: ["review thread context", "requested changes"],
    codexFlowRole: "Connect broken or missing flow proof to actionable PR review feedback.",
    limitation: "Only relevant when working from PR review comments.",
  },
  {
    id: "github:gh-fix-ci",
    label: "github:gh-fix-ci",
    source: "Codex GitHub plugin skill",
    nativeLevel: "native",
    usedFor: ["failed checks", "CI logs"],
    codexFlowRole: "Correlate flow failures with CI failures when PR checks break.",
    limitation: "Requires GitHub Actions/CI context.",
  },
  {
    id: "openai-docs",
    label: "openai-docs",
    source: "Codex system skill",
    nativeLevel: "native",
    usedFor: ["current Codex/OpenAI guidance"],
    codexFlowRole: "Verify Codex-native install/update guidance when product behavior changes.",
    limitation: "Used for OpenAI/Codex documentation lookup, not app verification.",
  },
  {
    id: "repo-e2e",
    label: "Existing repo E2E tooling",
    source: "Consuming repository tooling",
    nativeLevel: "repo-native",
    usedFor: ["repeatable E2E", "repo regression checks"],
    codexFlowRole: "Codex may run the app's existing E2E scripts from the terminal when the user approves test finalization.",
    limitation: "Codex Flow does not install or run its own independent browser session; ask before adding dependencies.",
  },
  {
    id: "gh-cli",
    label: "gh CLI fallback",
    source: "Local developer machine",
    nativeLevel: "fallback",
    usedFor: ["PR comments", "PR detection"],
    codexFlowRole: "Fallback only when the GitHub connector/plugin is unavailable.",
    limitation: "Not Codex-native; prefer GitHub connector/plugin first.",
  },
] as const satisfies readonly CodexCapability[];

export const codexNativeCapabilities = codexCapabilities.filter((capability) => capability.nativeLevel === "native");
export const nonNativeCapabilities = codexCapabilities.filter((capability) => capability.nativeLevel !== "native");
