import type { Fingerprint } from "../filesystem/stat";

export type OperationType = "create-file" | "create-folder";
export type OperationStatus = "pending" | "completed" | "partial" | "failed" | "undone";

export interface OperationItem {
  path: string;
  fingerprint: Fingerprint;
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
}
