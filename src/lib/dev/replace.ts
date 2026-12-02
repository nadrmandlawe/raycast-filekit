import { randomUUID } from "node:crypto";
import { chmod, lstat, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { FileKitError } from "../errors";
import { renameNoReplace, tempPathIn } from "../filesystem/transfer";

/**
 * Replaces a file's contents without ever losing the original: the new bytes are written to a temp
 * file next to it, the original moves into `backupRoot`, then the temp takes the original's name.
 * If the last step fails, the original is put back.
 */
export async function replaceContents(
  path: string,
  contents: Buffer | string,
  backupRoot: string,
): Promise<{ backupPath: string }> {
  const info = await lstat(path);
  if (!info.isFile()) throw new FileKitError("not-supported", `${basename(path)} isn't a regular file`);
  const temp = tempPathIn(dirname(path), extname(path));
  await writeFile(temp, contents, { flag: "wx", mode: info.mode & 0o777 });
  await chmod(temp, info.mode & 0o777);
  const backupDir = join(backupRoot, randomUUID());
  await mkdir(backupDir, { recursive: true });
  const backupPath = join(backupDir, basename(path));
  try {
    await renameNoReplace(path, backupPath);
  } catch (error) {
    await rm(temp, { force: true });
    throw error;
  }
  try {
    await renameNoReplace(temp, path);
  } catch (error) {
    await renameNoReplace(backupPath, path).catch(() => undefined);
    await rm(temp, { force: true });
    throw error;
  }
  return { backupPath };
}

/** Removes backups older than `days`. Undo for those edits then reports the backup as missing. */
export async function pruneBackups(backupRoot: string, days = 30, now = Date.now()): Promise<number> {
  let removed = 0;
  for (const name of await readdir(backupRoot).catch(() => [] as string[])) {
    const dir = join(backupRoot, name);
    const s = await stat(dir).catch(() => undefined);
    if (s?.isDirectory() && now - s.mtimeMs > days * 86_400_000) {
      await rm(dir, { recursive: true, force: true });
      removed += 1;
    }
  }
  return removed;
}
