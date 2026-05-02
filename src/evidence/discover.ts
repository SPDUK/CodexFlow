import { readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

export const findLatestEvidenceDir = async (flowsRoot = join("ai", "flows")): Promise<string | null> => {
  if (!existsSync(flowsRoot)) return null;
  const flows = await readdir(flowsRoot, { withFileTypes: true });
  const candidates = await Promise.all(
    flows
      .filter((entry) => entry.isDirectory())
      .map(async (flow) => {
        const flowDir = join(flowsRoot, flow.name);
        const runs = await readdir(flowDir, { withFileTypes: true }).catch(() => []);
        return Promise.all(
          runs
            .filter((entry) => entry.isDirectory())
            .map(async (run) => {
              const runDir = join(flowDir, run.name);
              const info = await stat(runDir);
              return { runDir, mtimeMs: info.mtimeMs };
            }),
        );
      }),
  );
  const flattened = candidates.flat().sort((a, b) => b.mtimeMs - a.mtimeMs);
  return flattened[0]?.runDir ?? null;
};
