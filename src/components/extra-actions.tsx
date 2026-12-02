import type { FileAction } from "./file-action-types";

/** Actions added by later versions (archives, conversion, info). Kept separate so File Actions stays small. */
export function extraFileActions(): FileAction[] {
  return [];
}
