import { existsSync } from "node:fs";
import { join } from "node:path";

export const detectPackageManager = (cwd: string): string | null => {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(join(cwd, "bun.lockb")) || existsSync(join(cwd, "bun.lock"))) return "bun";
  if (existsSync(join(cwd, "package-lock.json"))) return "npm";
  return null;
};

export const buildEnvironment = (cwd = process.cwd()) => ({
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  cwd,
  packageManager: detectPackageManager(cwd),
});
