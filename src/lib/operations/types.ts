import type { Fingerprint } from "../filesystem/stat";

/** Operations that produced a new item. Undo moves it to the Trash if it is unchanged. */
export const PRODUCING_TYPES = [
  "create-file",
  "create-folder",
  "copy",
  "duplicate",
  "compress",
  "extract",
  "convert",
  "scaffold",
] as const;
/** Operations that relocated an existing item. Undo moves it back if it is unchanged and the old spot is free. */
export const RELOCATING_TYPES = ["move", "rename", "organize"] as const;

export type ProducingType = (typeof PRODUCING_TYPES)[number];
export type RelocatingType = (typeof RELOCATING_TYPES)[number];
export type OperationType = ProducingType | RelocatingType;
export type OperationStatus = "pending" | "completed" | "partial" | "failed" | "undone";

export function isRelocating(type: OperationType): type is RelocatingType {
  return (RELOCATING_TYPES as readonly string[]).includes(type);
}

export interface OperationItem {
  /** Where the item is now. */
  path: string;
  fingerprint: Fingerprint;
  /** For move/rename: where it came from. */
  originalPath?: string;
  /** For a replace: the path whose previous item went to the Trash. */
  replacedPath?: string;
}

export interface FileOperation {
  id: string;
  type: OperationType;
  /** Short human label, such as "Created notes.md". Never contains file contents. */
  label: string;
  timestamp: number;
  status: OperationStatus;
  items: OperationItem[];
  undoable: boolean;
  /** Folders this operation created (deepest last). Undo removes them again if they are empty. */
  createdFolders?: string[];
}
