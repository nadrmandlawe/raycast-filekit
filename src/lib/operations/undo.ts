import { readdir } from "node:fs/promises";
import { basename } from "node:path";
import { compareFingerprint, fingerprint } from "../filesystem/stat";
import type { FileOperation, OperationItem, OperationStatus } from "./types";

/** Files Finder drops into folders by itself; a folder holding only these still counts as empty. */
const IGNORABLE = new Set([".DS_Store"]);

export type ItemOutcome =
  | { path: string; result: "trashed" }
  | { path: string; result: "already-gone" }
  | { path: string; result: "refused"; reason: string };

export interface UndoResult {
  status: OperationStatus;
  outcomes: ItemOutcome[];
  summary: string;
}

async function isEffectivelyEmpty(path: string): Promise<boolean> {
  const entries = await readdir(path);
  return entries.every((entry) => IGNORABLE.has(entry));
}

async function checkItem(item: OperationItem): Promise<{ ok: true } | ItemOutcome> {
  const current = await fingerprint(item.path);
  const diff = compareFingerprint(item.fingerprint, current);
  const name = basename(item.path);
  switch (diff) {
    case "missing":
      return { path: item.path, result: "already-gone" };
    case "replaced":
      return { path: item.path, result: "refused", reason: `${name} was replaced by a different item` };
    case "modified":
      return { path: item.path, result: "refused", reason: `${name} has changed since it was created` };
    case "same":
      if (item.fingerprint.isDirectory && !(await isEffectivelyEmpty(item.path))) {
        return { path: item.path, result: "refused", reason: `${name} is no longer empty` };
      }
      return { ok: true };
  }
}

/**
 * Undoes a create operation by moving each unchanged item to the Trash. Items that changed
 * after creation are left alone. Nothing is ever deleted permanently.
 */
export async function undoOperation(op: FileOperation, trash: (path: string) => Promise<void>): Promise<UndoResult> {
  const outcomes: ItemOutcome[] = [];
  for (const item of [...op.items].reverse()) {
    const check = await checkItem(item);
    if ("result" in check) {
      outcomes.push(check);
      continue;
    }
    await trash(item.path);
    outcomes.push({ path: item.path, result: "trashed" });
  }

  const trashed = outcomes.filter((o) => o.result === "trashed").length;
  const gone = outcomes.filter((o) => o.result === "already-gone").length;
  const refused = outcomes.filter((o): o is Extract<ItemOutcome, { result: "refused" }> => o.result === "refused");

  let status: OperationStatus;
  if (refused.length === 0) {
    status = "undone";
  } else if (trashed > 0) {
    status = "partial";
  } else {
    status = "failed";
  }

  let summary: string;
  if (refused.length > 0) {
    summary = `Not undone: ${refused[0].reason}`;
  } else if (trashed === 0 && gone > 0) {
    summary = "Nothing to undo: it was already removed";
  } else {
    const names = op.items.map((i) => basename(i.path));
    summary = `Moved ${names.length === 1 ? names[0] : `${names.length} items`} to the Trash`;
    if (op.items.some((i) => i.replacedPath)) {
      summary += " (the replaced file is still in the Trash)";
    }
  }
  return { status, outcomes, summary };
}
