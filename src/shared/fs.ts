import { mkdir, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

export const ensureDir = async (path: string): Promise<string> => {
  await mkdir(path, { recursive: true });
  return path;
};

export const pathExists = (path: string): boolean => existsSync(path);

export const listFilesRecursive = async (root: string): Promise<readonly string[]> => {
  if (!existsSync(root)) return [];
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const absolute = join(root, entry.name);
      return entry.isDirectory() ? listFilesRecursive(absolute) : [absolute];
    }),
  );
  return nested.flat().sort();
};

export const fileSize = async (path: string): Promise<number> => {
  const info = await stat(path);
  return info.size;
};
