import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { discoverArtifacts } from "./artifacts.js";
import { buildEvidenceSummary, buildRunMarkdown } from "./summary.js";
import { buildEvidenceViewer } from "./viewer.js";
import type { EvidenceInput, EvidenceSummary } from "./types.js";
import { extractBrowserErrors, extractServerErrors } from "../logs/errors.js";
import { redactSecrets } from "../logs/redaction.js";

export const timestampSlug = (date = new Date()): string => date.toISOString().replace(/[:.]/g, "-");
export const defaultRunDir = (flow: string, timestamp = timestampSlug()): string => join("ai", "flows", flow, timestamp);

const readTextIfExists = async (path: string): Promise<string> => (existsSync(path) ? readFile(path, "utf8") : "");

export const writeEvidenceRun = async (runDir: string, input: EvidenceInput): Promise<EvidenceSummary> => {
  await mkdir(join(runDir, "screenshots"), { recursive: true });

  for (const file of ["browser-console.log", "browser-errors.log", "server.log"]) {
    const path = join(runDir, file);
    if (!existsSync(path)) await writeFile(path, "", "utf8");
  }
  for (const file of ["network.json", "failed-requests.json", "session-log.json"]) {
    const path = join(runDir, file);
    if (!existsSync(path)) await writeFile(path, "[]\n", "utf8");
  }

  const browserConsole = redactSecrets(await readTextIfExists(join(runDir, "browser-console.log")));
  const serverLog = redactSecrets(await readTextIfExists(join(runDir, "server.log")));
  await writeFile(join(runDir, "browser-console.log"), browserConsole, "utf8");
  await writeFile(join(runDir, "server.log"), serverLog, "utf8");

  const artifactsBeforeViewer = await discoverArtifacts(runDir);
  const summaryWithoutViewer = buildEvidenceSummary({
    ...input,
    consoleErrorCount: input.consoleErrorCount ?? extractBrowserErrors(browserConsole).length,
    serverErrorCount: input.serverErrorCount ?? extractServerErrors(serverLog).length,
    artifacts: artifactsBeforeViewer,
  });
  await writeFile(join(runDir, "viewer.html"), buildEvidenceViewer(summaryWithoutViewer), "utf8");

  const artifacts = await discoverArtifacts(runDir);
  const summary = buildEvidenceSummary({ ...summaryWithoutViewer, artifacts, viewer: "viewer.html" });
  await writeFile(join(runDir, "evidence.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
  await writeFile(join(runDir, "run.md"), buildRunMarkdown(summary), "utf8");
  return summary;
};

export const readEvidenceSummary = async (runDir: string): Promise<EvidenceSummary> => {
  const raw = await readFile(join(runDir, "evidence.json"), "utf8");
  return JSON.parse(raw) as EvidenceSummary;
};
