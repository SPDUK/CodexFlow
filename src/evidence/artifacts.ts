import { relative } from "node:path";
import { fileSize, listFilesRecursive } from "../shared/fs.js";
import type { EvidenceArtifact, EvidenceArtifactType } from "./types.js";

const artifactTypeForPath = (path: string): EvidenceArtifactType => {
  const lower = path.toLowerCase();
  if (lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".webp")) return "screenshot";
  if (lower.endsWith(".log")) return "log";
  if (lower.endsWith("network.json") || lower.endsWith("failed-requests.json")) return "network";
  if (lower.endsWith("viewer.html")) return "viewer";
  if (lower.endsWith(".json") || lower.endsWith("run.md")) return "metadata";
  return "other";
};

export const discoverArtifacts = async (runDir: string): Promise<readonly EvidenceArtifact[]> => {
  const files = await listFilesRecursive(runDir);
  const artifacts = await Promise.all(
    files.map(async (file) => ({
      path: relative(runDir, file),
      type: artifactTypeForPath(file),
      sizeBytes: await fileSize(file),
    })),
  );
  return artifacts.sort((a, b) => a.path.localeCompare(b.path));
};

export const screenshotPaths = (artifacts: readonly EvidenceArtifact[]): readonly string[] =>
  artifacts.filter((artifact) => artifact.type === "screenshot").map((artifact) => artifact.path);
