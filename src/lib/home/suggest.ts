import { archiveKind } from "../archive/tar";
import { dataFormatOf } from "../dev/structured";
import { extensionOf } from "../filesystem/names";
import { kindOf } from "../kinds";

export interface SelectionShape {
  paths: string[];
  folders: number;
}

/**
 * The File Action ids most worth showing first for this selection, best first. Context only reorders:
 * every action stays reachable through search.
 */
export function suggestActions(sel: SelectionShape): string[] {
  const { paths, folders } = sel;
  if (paths.length === 0) return [];
  const files = paths.length - folders;
  const names = paths.map((p) => p.split("/").pop() ?? p);
  if (folders === 2 && paths.length === 2) return ["compare-folders", "copy-path", "find-duplicates"];
  if (folders === 1 && paths.length === 1) {
    return [
      "smart-organize",
      "analyze-folder",
      "terminal",
      "project-inspector",
      "export-context",
      "find-duplicates",
      "search-here",
      "directory-tree",
      "search-in-files",
      "copy-path",
    ];
  }
  if (folders === 0) {
    const kinds = new Set(names.map(kindOf));
    if (names.every((n) => archiveKind(n))) return ["extract", "checksum", "copy-path", "move-to"];
    if (names.every((n) => extensionOf(n) === "pdf"))
      return names.length > 1
        ? ["merge-pdfs", "pdf-toolkit", "recognize-text", "compress", "copy-path"]
        : ["pdf-toolkit", "recognize-text", "copy-contents", "copy-path", "move-to"];
    if (kinds.size === 1 && kinds.has("Images"))
      return [
        "convert",
        "media-toolkit",
        "images-to-pdf",
        "recognize-text",
        "strip-metadata",
        "optimize",
        "batch-rename",
      ];
    if (files === 1 && names.every((n) => dataFormatOf(extensionOf(n))))
      return ["format-data", "convert", "copy-contents", "editor"];
    if (kinds.size === 1 && (kinds.has("Audio") || kinds.has("Video")))
      return ["media-toolkit", "convert", "media-info", "copy-path", "move-to"];
    const textual = names.every(
      (n) => kindOf(n) === "Code" || kindOf(n) === "Documents" || dataFormatOf(extensionOf(n)),
    );
    if (textual && files === 2) return ["compare", "editor", "copy-path", "transform-text"];
    if (names.every((n) => kindOf(n) === "Code" || kindOf(n) === "Documents"))
      return ["editor", "transform-text", "copy-contents", "search-in-files", "copy-path"];
  }
  return ["copy-path", "rename", "duplicate", "move-to", "compress", "tags"];
}
