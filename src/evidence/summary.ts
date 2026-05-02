import type { EvidenceInput, EvidenceSummary } from "./types.js";
import { buildEnvironment } from "./environment.js";

const list = (values: readonly string[]): string => (values.length ? values.map((value) => `- ${value}`).join("\n") : "- None");

export const buildEvidenceSummary = (input: EvidenceInput): EvidenceSummary => {
  const artifacts = input.artifacts ?? [];
  return {
    flow: input.flow,
    userRequest: input.userRequest,
    status: input.status ?? "unknown",
    createdAt: input.createdAt ?? new Date().toISOString(),
    branch: input.branch ?? null,
    commit: input.commit ?? null,
    appUrl: input.appUrl ?? null,
    executionPath: input.executionPath,
    commands: input.commands ?? [],
    consoleErrorCount: input.consoleErrorCount ?? 0,
    serverErrorCount: input.serverErrorCount ?? 0,
    networkFailureCount: input.networkFailureCount ?? 0,
    screenshots: input.screenshots ?? artifacts.filter((artifact) => artifact.type === "screenshot").map((artifact) => artifact.path),
    viewer: input.viewer ?? artifacts.find((artifact) => artifact.type === "viewer")?.path ?? null,
    prUrl: input.prUrl ?? null,
    prCommentUrl: input.prCommentUrl ?? null,
    driftNotes: input.driftNotes ?? [],
    environment: input.environment ?? buildEnvironment(),
    artifacts,
  };
};

export const buildRunMarkdown = (summary: EvidenceSummary): string => `# Codex Flow Evidence Run

- Flow: ${summary.flow}
- User request: ${summary.userRequest}
- Date: ${summary.createdAt}
- Branch: ${summary.branch ?? "unknown"}
- Commit: ${summary.commit ?? "unknown"}
- URL: ${summary.appUrl ?? "unknown"}
- Execution path: ${summary.executionPath}
- Status: ${summary.status}
- Console errors: ${summary.consoleErrorCount}
- Server errors: ${summary.serverErrorCount}
- Network failures: ${summary.networkFailureCount}
- Viewer: ${summary.viewer ?? "none"}
- PR: ${summary.prUrl ?? "none"}
- PR comment: ${summary.prCommentUrl ?? "none"}

## Commands
${list(summary.commands)}

## Screenshots
${list(summary.screenshots)}

## Drift Notes
${list(summary.driftNotes)}

## Artifacts
${summary.artifacts.length ? summary.artifacts.map((artifact) => `- ${artifact.path} (${artifact.type}, ${artifact.sizeBytes} bytes)`).join("\n") : "- None"}

## Environment
- Node: ${summary.environment.node}
- Platform: ${summary.environment.platform}
- Arch: ${summary.environment.arch}
- Package manager: ${summary.environment.packageManager ?? "unknown"}
- CWD: ${summary.environment.cwd}
`;
