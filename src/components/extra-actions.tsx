import { Icon } from "@raycast/api";
import { compressSelection, extractSelection, isArchive } from "../lib/actions/archive-flows";
import { runImageTool } from "../lib/actions/convert-flows";
import { ConvertList } from "./ConvertList";
import { BatchRenameForm } from "./BatchRenameForm";
import { ChecksumList } from "./ChecksumList";
import type { FileAction } from "./file-action-types";
import { FileInfoList } from "./FileInfoList";
import { SaveScaffoldForm } from "./ProjectForms";
import { TemplateFromFile } from "./TemplateFromFile";
import { AnalyzeView } from "./AnalyzeView";
import { CleanupView } from "./CleanupView";
import { DuplicatesView } from "./DuplicatesView";
import { OrganizeView } from "./OrganizeView";
import { removeItems } from "../lib/actions/organize-flows";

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
    {
      id: "save-template",
      section: "Developer Tools",
      title: "Save as File Template…",
      icon: Icon.SaveDocument,
      keywords: ["template", "new file"],
      applies: (i) => i.paths.length === 1 && i.folders === 0,
      view: (p) => <TemplateFromFile path={p[0]} />,
    },
    {
      id: "save-scaffold",
      section: "Developer Tools",
      title: "Save as Project Template…",
      icon: Icon.Hammer,
      keywords: ["scaffold", "boilerplate", "project"],
      applies: (i) => i.paths.length === 1 && i.folders === 1,
      view: (p) => <SaveScaffoldForm dir={p[0]} />,
    },
    {
      id: "smart-organize",
      section: "File Management",
      title: "Smart Organize…",
      icon: Icon.Folder,
      keywords: ["sort", "tidy", "clean"],
      applies: (i) => i.paths.length === 1 && i.folders === 1,
      view: (p, prefs) => <OrganizeView root={p[0]} prefs={prefs} />,
    },
    {
      id: "analyze-folder",
      section: "File Management",
      title: "Analyze Folder",
      icon: Icon.PieChart,
      keywords: ["size", "space", "storage"],
      applies: (i) => i.paths.length === 1 && i.folders === 1,
      view: (p, prefs) => <AnalyzeView root={p[0]} prefs={prefs} />,
    },
    {
      id: "find-duplicates",
      section: "File Management",
      title: "Find Duplicates",
      icon: Icon.CopyClipboard,
      keywords: ["duplicate", "same", "copies"],
      applies: (i) => i.paths.length === 1 && i.folders === 1,
      view: (p, prefs) => <DuplicatesView root={p[0]} prefs={prefs} />,
    },
    {
      id: "clean-up",
      section: "File Management",
      title: "Clean Up Storage",
      icon: Icon.Trash,
      keywords: ["large", "old", "empty"],
      applies: (i) => i.paths.length === 1 && i.folders === 1,
      view: (p, prefs) => <CleanupView root={p[0]} prefs={prefs} />,
    },
    {
      id: "review",
      section: "File Management",
      title: "Move to Review Folder",
      icon: Icon.Tray,
      keywords: ["later", "trash", "remove", "declutter"],
      run: (p, prefs) => removeItems(p, "review", prefs).then(() => undefined),
    },
  ];
}
