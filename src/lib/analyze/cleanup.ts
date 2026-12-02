import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { IGNORABLE_NAMES } from "../filesystem/stat";
import { runFile } from "../shell/run";
import { LinkTracker, type ScanEntry, walk, type WalkOptions, type WalkStats } from "../scan/walk";

export interface CleanupResult {
  entries: ScanEntry[];
  stats: WalkStats;
}

/** Files at least `minBytes` large, largest first. */
export async function findLargeFiles(
  root: string,
  minBytes: number,
  options: WalkOptions = {},
  limit = 500,
): Promise<CleanupResult> {
  const stats: WalkStats = { count: 0, truncated: false, unreadable: [] };
  const links = new LinkTracker();
  const found: ScanEntry[] = [];
  for await (const e of walk(root, options, stats)) {
    if (e.isDir || e.isLink || e.size < minBytes || !links.first(e)) continue;
    found.push(e);
  }
  return { entries: found.sort((a, b) => b.size - a.size).slice(0, limit), stats };
}

/** Files not modified for `days` days, oldest first. */
export async function findOldFiles(
  root: string,
  days: number,
  options: WalkOptions = {},
  limit = 500,
  now = Date.now(),
): Promise<CleanupResult> {
  const cutoff = now - days * 86_400_000;
  const stats: WalkStats = { count: 0, truncated: false, unreadable: [] };
  const found: ScanEntry[] = [];
  for await (const e of walk(root, options, stats)) {
    if (e.isDir || e.isLink || e.mtimeMs > cutoff) continue;
    found.push(e);
  }
  return { entries: found.sort((a, b) => a.mtimeMs - b.mtimeMs).slice(0, limit), stats };
}

/**
 * Folders that contain nothing but Finder's .DS_Store files, including folders whose only
 * contents are other empty folders. The root itself is never reported. Deepest first.
 */
export async function findEmptyFolders(root: string, options: WalkOptions = {}): Promise<CleanupResult> {
  const stats: WalkStats = { count: 0, truncated: false, unreadable: [] };
  const dirs: ScanEntry[] = [];
  for await (const e of walk(root, { ...options, includeHidden: true }, stats)) {
    if (e.isDir && !e.isBundle && !e.isLink) dirs.push(e);
  }
  const empty = new Set<string>();
  for (const d of [...dirs].sort((a, b) => b.depth - a.depth)) {
    let names: string[];
    try {
      names = await readdir(d.path);
    } catch {
      continue;
    }
    if (names.every((n) => IGNORABLE_NAMES.has(n) || empty.has(join(d.path, n)))) empty.add(d.path);
  }
  // Report only the outermost empty folder of each empty subtree.
  const outer = dirs.filter((d) => empty.has(d.path) && !empty.has(join(d.path, "..")));
  return { entries: outer.sort((a, b) => b.depth - a.depth), stats };
}

/** "Last opened" dates from Spotlight, for up to 200 files at a time. Missing values are left out. */
export async function lastUsedDates(paths: string[]): Promise<Map<string, number>> {
  const result = new Map<string, number>();
  for (let i = 0; i < paths.length; i += 200) {
    const chunk = paths.slice(i, i + 200);
    try {
      const { stdout } = await runFile("/usr/bin/mdls", ["-raw", "-name", "kMDItemLastUsedDate", ...chunk], {
        timeoutMs: 15_000,
      });
      const values = stdout.split("\0");
      chunk.forEach((p, j) => {
        const v = values[j]?.trim();
        if (v && v !== "(null)") {
          const t = Date.parse(v.replace(" +0000", "Z").replace(" ", "T"));
          if (Number.isFinite(t)) result.set(p, t);
        }
      });
    } catch {
      // Spotlight may be off for this volume; dates simply stay unknown.
    }
  }
  return result;
}
