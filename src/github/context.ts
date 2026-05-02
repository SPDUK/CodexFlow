import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const runGit = (args: readonly string[]): string | null => {
  const result = spawnSync("git", [...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  return result.status === 0 ? result.stdout.trim() || null : null;
};

const runGh = (args: readonly string[], input?: string): string | null => {
  const result = spawnSync("gh", [...args], { input, encoding: "utf8", stdio: ["pipe", "pipe", "ignore"] });
  return result.status === 0 ? result.stdout.trim() || null : null;
};

export type GitContext = {
  readonly branch: string | null;
  readonly commit: string | null;
  readonly repository: string | null;
  readonly prNumber: number | null;
  readonly prUrl: string | null;
  readonly hasGh: boolean;
};

export const hasCommand = (command: string): boolean => {
  const checker = process.platform === "win32" ? "where" : "command";
  const args = process.platform === "win32" ? [command] : ["-v", command];
  const result = spawnSync(checker, args, { shell: process.platform !== "win32", stdio: "ignore" });
  return result.status === 0;
};

export const readGitContext = (): GitContext => {
  const hasGh = hasCommand("gh");
  const prJson = hasGh ? runGh(["pr", "view", "--json", "number,url"]) : null;
  const parsedPr = prJson ? parsePrJson(prJson) : { prNumber: null, prUrl: null };
  return {
    branch: runGit(["branch", "--show-current"]),
    commit: runGit(["rev-parse", "HEAD"]),
    repository: hasGh ? runGh(["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]) : null,
    prNumber: parsedPr.prNumber,
    prUrl: parsedPr.prUrl,
    hasGh,
  };
};

const parsePrJson = (json: string): { readonly prNumber: number | null; readonly prUrl: string | null } => {
  try {
    const parsed = JSON.parse(json) as { readonly number?: unknown; readonly url?: unknown };
    return {
      prNumber: typeof parsed.number === "number" ? parsed.number : null,
      prUrl: typeof parsed.url === "string" ? parsed.url : null,
    };
  } catch {
    return { prNumber: null, prUrl: null };
  }
};

export const postPrCommentWithGh = (prNumber: number, body: string): boolean => {
  try {
    execFileSync("gh", ["pr", "comment", String(prNumber), "--body-file", "-"], {
      input: body,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return true;
  } catch {
    return false;
  }
};

export const findRepoRoot = (start = process.cwd()): string | null => {
  const root = runGit(["rev-parse", "--show-toplevel"]);
  if (root) return root;
  return existsSync(join(start, ".git")) ? start : null;
};
