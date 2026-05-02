import type { EvidenceSummary } from "./types.js";

const escapeHtml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");

const itemList = (values: readonly string[]): string =>
  values.length ? values.map((value) => `<li>${escapeHtml(value)}</li>`).join("\n") : "<li>None</li>";

export const buildEvidenceViewer = (summary: EvidenceSummary): string => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Codex Flow Evidence - ${escapeHtml(summary.flow)}</title>
  <style>
    body { font-family: ui-sans-serif, system-ui, sans-serif; margin: 32px; color: #17202a; background: #f6f7f4; }
    main { max-width: 960px; margin: 0 auto; background: white; border: 1px solid #d8dccf; border-radius: 24px; padding: 28px; }
    code, pre { background: #eef0e8; border-radius: 8px; padding: 2px 6px; }
    .status { display: inline-block; padding: 6px 10px; border-radius: 999px; background: #dff4df; font-weight: 700; }
    .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
    .metric { background: #f8faf4; border: 1px solid #e4e8dc; border-radius: 16px; padding: 12px; }
    img { max-width: 100%; border-radius: 16px; border: 1px solid #d8dccf; }
  </style>
</head>
<body>
  <main>
    <h1>Codex Flow Evidence</h1>
    <p class="status">${escapeHtml(summary.status)}</p>
    <p>${escapeHtml(summary.userRequest)}</p>
    <section class="metrics">
      <div class="metric"><strong>Console</strong><br>${summary.consoleErrorCount} errors</div>
      <div class="metric"><strong>Server</strong><br>${summary.serverErrorCount} errors</div>
      <div class="metric"><strong>Network</strong><br>${summary.networkFailureCount} failures</div>
      <div class="metric"><strong>Execution</strong><br>${escapeHtml(summary.executionPath)}</div>
    </section>
    <h2>Screenshots</h2>
    ${summary.screenshots.map((path) => `<figure><img src="./${escapeHtml(path)}" alt="${escapeHtml(path)}"><figcaption>${escapeHtml(path)}</figcaption></figure>`).join("\n") || "<p>No screenshots captured.</p>"}
    <h2>Commands</h2><ul>${itemList(summary.commands)}</ul>
    <h2>Drift Notes</h2><ul>${itemList(summary.driftNotes)}</ul>
    <h2>Artifacts</h2><ul>${summary.artifacts.map((artifact) => `<li>${escapeHtml(artifact.path)} (${artifact.type}, ${artifact.sizeBytes} bytes)</li>`).join("\n") || "<li>None</li>"}</ul>
  </main>
</body>
</html>
`;
