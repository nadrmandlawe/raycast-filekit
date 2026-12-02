import { readdir } from "node:fs/promises";
import { basename } from "node:path";
import { errnoCode } from "../errors";
import { compareWithDisk, IGNORABLE_NAMES } from "../filesystem/stat";
import { renameSafely } from "../filesystem/transfer";
import { type FileOperation, isRelocating, type OperationItem, type OperationStatus } from "./types";

export type ItemOutcome =
  | { path: string; result: "trashed" }
  | { path: string; result: "restored" }
  | { path: string; result: "already-gone" }
  | { path: string; result: "refused"; reason: string };

export interface UndoResult {
  status: OperationStatus;
  outcomes: ItemOutcome[];
  summary: string;
}

async function isEffectivelyEmpty(path: string): Promise<boolean> {
  const entries = await readdir(path);
  return entries.every((entry) => IGNORABLE_NAMES.has(entry));
}

async function checkItem(item: OperationItem, emptyFolderRequired: boolean): Promise<{ ok: true } | ItemOutcome> {
  const diff = await compareWithDisk(item.path, item.fingerprint);
  const name = basename(item.path);
  switch (diff) {
    case "missing":
      return { path: item.path, result: "already-gone" };
    case "replaced":
      return { path: item.path, result: "refused", reason: `${name} was replaced by a different item` };
    case "modified":
      return { path: item.path, result: "refused", reason: `${name} has changed since then` };
    case "same":
      if (emptyFolderRequired && item.fingerprint.isDirectory && !(await isEffectivelyEmpty(item.path))) {
        return { path: item.path, result: "refused", reason: `${name} is no longer empty` };
      }
      return { ok: true };
  }
}

/**
 * Undoes an operation. Produced items (created, copied, converted…) go to the Trash if unchanged;
 * moved or renamed items go back if unchanged and their old spot is still free. Nothing is
 * deleted permanently and nothing is overwritten.
 */
export async function undoOperation(op: FileOperation, trash: (path: string) => Promise<void>): Promise<UndoResult> {
  const outcomes: ItemOutcome[] = [];
  const relocating = isRelocating(op.type);

  for (const item of [...op.items].reverse()) {
    // A created folder must still be empty. Copies and extractions carry a tree digest instead.
    const check = await checkItem(item, op.type === "create-folder");
    if ("result" in check) {
      outcomes.push(check);
      continue;
    }
    if (relocating) {
      if (!item.originalPath) {
        outcomes.push({ path: item.path, result: "refused", reason: "The original location wasn't recorded" });
        continue;
      }
      try {
        await renameSafely(item.path, item.originalPath);
        outcomes.push({ path: item.path, result: "restored" });
      } catch (error) {
        const reason =
          errnoCode(error) === "EEXIST"
            ? `Something else is now at ${basename(item.originalPath)}`
            : `${basename(item.path)} couldn't be moved back: ${(error as Error).message}`;
        outcomes.push({ path: item.path, result: "refused", reason });
      }
      continue;
    }
    await trash(item.path);
    outcomes.push({ path: item.path, result: "trashed" });
  }

  const done = outcomes.filter((o) => o.result === "trashed" || o.result === "restored").length;
  const gone = outcomes.filter((o) => o.result === "already-gone").length;
  const refused = outcomes.filter((o): o is Extract<ItemOutcome, { result: "refused" }> => o.result === "refused");

  let status: OperationStatus;
  if (refused.length === 0) {
    status = "undone";
  } else if (done > 0) {
    status = "partial";
  } else {
    status = "failed";
  }

  const count = (n: number) => (n === 1 ? basename(op.items[0].path) : `${n} items`);
  let summary: string;
  if (refused.length > 0) {
    summary =
      done > 0 ? `Undid ${done} of ${op.items.length}. ${refused[0].reason}` : `Not undone: ${refused[0].reason}`;
  } else if (done === 0 && gone > 0) {
    summary = "Nothing to undo: it was already removed";
  } else if (relocating) {
    summary = `Moved ${count(done)} back`;
  } else {
    summary = `Moved ${count(done)} to the Trash`;
    if (op.items.some((i) => i.replacedPath)) {
      summary += " (the replaced file is still in the Trash)";
    }
  }
  return { status, outcomes, summary };
}
