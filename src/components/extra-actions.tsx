import { Icon } from "@raycast/api";
import { compressSelection, extractSelection, isArchive } from "../lib/actions/archive-flows";
import { runImageTool } from "../lib/actions/convert-flows";
import { ConvertList } from "./ConvertList";
import { BatchRenameForm } from "./BatchRenameForm";
import { ChecksumList } from "./ChecksumList";
import type { FileAction } from "./file-action-types";
import { FileInfoList } from "./FileInfoList";

/** Actions from later versions (archives, bulk rename, info). Kept separate so File Actions stays small. */
export function extraFileActions(): FileAction[] {
  return [
    {
      id: "batch-rename",
      section: "File Management",
      title: "Batch Rename…",
      icon: Icon.Pencil,
      keywords: ["rename", "number", "replace", "regex"],
      view: (p, prefs) => <BatchRenameForm paths={p} prefs={prefs} />,
    },
    {
      id: "compress",
      section: "Convert & Compress",
      title: "Compress to Zip",
      icon: Icon.Box,
      keywords: ["zip", "archive"],
      run: (p, prefs) => compressSelection(p, prefs),
    },
    {
      id: "extract",
      section: "Convert & Compress",
      title: "Extract Archive",
      icon: Icon.Box,
      keywords: ["unzip", "untar", "decompress"],
      applies: (i) => i.paths.some(isArchive),
      run: (p, prefs) => extractSelection(p, prefs),
    },
    {
      id: "convert",
      section: "Convert & Compress",
      title: "Convert…",
      icon: Icon.Switch,
      keywords: ["format", "png", "jpg", "pdf", "docx", "markdown", "yaml", "csv", "mp4", "mp3", "resize"],
      applies: (i) => i.folders === 0,
      view: (p, prefs) => <ConvertList paths={p} prefs={prefs} />,
    },
    {
      id: "strip-metadata",
      section: "Convert & Compress",
      title: "Remove Image Metadata",
      icon: Icon.EyeDisabled,
      keywords: ["exif", "gps", "privacy"],
      applies: (i) => i.folders === 0,
      run: (p, prefs) => runImageTool(p, prefs, "image:strip-metadata"),
    },
    {
      id: "optimize",
      section: "Convert & Compress",
      title: "Optimize Images",
      icon: Icon.Gauge,
      keywords: ["compress", "smaller", "jpeg"],
      applies: (i) => i.folders === 0,
      run: (p, prefs) => runImageTool(p, prefs, "image:optimize"),
    },
    {
      id: "info",
      section: "Developer Tools",
      title: "File Info",
      icon: Icon.Info,
      keywords: ["size", "details", "metadata"],
      view: (p) => <FileInfoList paths={p} />,
    },
    {
      id: "checksum",
      section: "Developer Tools",
      title: "Calculate Checksum",
      icon: Icon.Fingerprint,
      keywords: ["hash", "sha256", "md5", "verify"],
      applies: (i) => i.folders === 0,
      view: (p) => <ChecksumList paths={p} />,
    },
  ];
}
