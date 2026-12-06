/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Default Folder - Used when no Finder window is open. Leave empty for the Desktop. */
  "defaultFolder"?: string,
  /** After Creating - What to do with a new file */
  "afterCreate": "reveal" | "open" | "both" | "none",
  /** Default Filename - Base name for new files */
  "defaultFileName": string,
  /** Default File Type - Used by Quick New File when the name has no extension. New File can change it with ⌘⇧D. */
  "defaultType": "txt" | "md" | "json" | "ts" | "js" | "py" | "html" | "sh",
  /** undefined - Fill new files with a minimal template */
  "includeStarterContent": boolean,
  /** Terminal - Terminal for Open in Terminal. Leave empty to use an installed terminal such as Ghostty or iTerm, else Terminal. */
  "preferredTerminal"?: import("@raycast/api").Application,
  /** Code Editor - For Open in Editor and for opening new code files. Leave empty to use an installed editor such as Cursor, VS Code or Zed. */
  "defaultEditor"?: import("@raycast/api").Application,
  /** Text & Markdown Editor - For .txt, .md and other text files. Leave empty to use the Code Editor or the system default. */
  "textEditor"?: import("@raycast/api").Application,
  /** Image Editor - For Open in Image Editor and new images. Leave empty for the system default (Preview). */
  "imageEditor"?: import("@raycast/api").Application,
  /** Git Client - For Open in Git Client. Leave empty to use an installed client such as Tower, Fork or GitHub Desktop. */
  "gitClient"?: import("@raycast/api").Application,
  /** New File List - Show the Favorites section */
  "showFavorites": boolean,
  /** undefined - Show the Recently Used section */
  "showRecents": boolean,
  /** When a Name Exists - FileKit never overwrites silently */
  "conflictPolicy": "keep-both" | "skip" | "ask" | "replace",
  /** Safety - Ask before moving anything to the Trash */
  "confirmDestructive": boolean,
  /** undefined - Stores paths and file metadata only, never contents */
  "operationHistory": boolean,
  /** History Size - Operations to remember (10–1000) */
  "maxHistory": string,
  /** Extra File Types - Comma-separated extensions to add as empty types, for example: astro, vue, lua */
  "customExtensions"?: string,
  /** Extra Tool Folders - Colon-separated folders to search for command-line tools */
  "extraExecutablePaths"?: string,
  /** Extract Size Limit (GB) - Archives that would expand beyond this are refused */
  "maxExtractGB": string,
  /** Image Quality - 1–100, used for JPEG, HEIC, AVIF, WebP and Optimize */
  "imageQuality": string,
  /** Intelligence - What powers Ask FileKit, Smart Rename, Suggest Folders and Summarize. Built-in rules work offline and need nothing else. */
  "aiProvider": "rules" | "raycast" | "ollama" | "openai",
  /**  - Off: online providers (Raycast AI, OpenAI-compatible services) only see file names and basic details. Ollama on this Mac may always read contents. */
  "aiSendContents": boolean,
  /** Ollama Model - For example llama3.2 or qwen2.5. Ollama must be running on this Mac. */
  "ollamaModel": string,
  /** OpenAI-Compatible URL - Base URL of an OpenAI-compatible API, such as https://api.openai.com/v1 or a local server. */
  "aiBaseUrl": string,
  /** OpenAI-Compatible Model - Model name for that service. */
  "aiModel": string,
  /** OpenAI-Compatible API Key - Raycast keeps it in your Keychain. Leave it empty for local servers that need no key. */
  "aiApiKey"?: string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `filekit-home` command */
  export type FilekitHome = ExtensionPreferences & {}
  /** Preferences accessible in the `new-file` command */
  export type NewFile = ExtensionPreferences & {}
  /** Preferences accessible in the `quick-new-file` command */
  export type QuickNewFile = ExtensionPreferences & {}
  /** Preferences accessible in the `new-from-clipboard` command */
  export type NewFromClipboard = ExtensionPreferences & {}
  /** Preferences accessible in the `new-from-clipboard-as` command */
  export type NewFromClipboardAs = ExtensionPreferences & {}
  /** Preferences accessible in the `new-folder` command */
  export type NewFolder = ExtensionPreferences & {}
  /** Preferences accessible in the `undo-last-operation` command */
  export type UndoLastOperation = ExtensionPreferences & {}
  /** Preferences accessible in the `diagnostics` command */
  export type Diagnostics = ExtensionPreferences & {}
  /** Preferences accessible in the `file-actions` command */
  export type FileActions = ExtensionPreferences & {}
  /** Preferences accessible in the `organize-toolkit` command */
  export type OrganizeToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `finder-toolkit` command */
  export type FinderToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `developer-toolkit` command */
  export type DeveloperToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `automation-toolkit` command */
  export type AutomationToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `copy-path` command */
  export type CopyPath = ExtensionPreferences & {}
  /** Preferences accessible in the `copy-relative-path` command */
  export type CopyRelativePath = ExtensionPreferences & {}
  /** Preferences accessible in the `copy-filename` command */
  export type CopyFilename = ExtensionPreferences & {}
  /** Preferences accessible in the `copy-file-contents` command */
  export type CopyFileContents = ExtensionPreferences & {}
  /** Preferences accessible in the `cut-files` command */
  export type CutFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `paste-here` command */
  export type PasteHere = ExtensionPreferences & {}
  /** Preferences accessible in the `duplicate-files` command */
  export type DuplicateFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `copy-to` command */
  export type CopyTo = ExtensionPreferences & {}
  /** Preferences accessible in the `move-to` command */
  export type MoveTo = ExtensionPreferences & {}
  /** Preferences accessible in the `open-in-terminal` command */
  export type OpenInTerminal = ExtensionPreferences & {}
  /** Preferences accessible in the `open-in-editor` command */
  export type OpenInEditor = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-favorite-folders` command */
  export type ManageFavoriteFolders = ExtensionPreferences & {}
  /** Preferences accessible in the `batch-rename` command */
  export type BatchRename = ExtensionPreferences & {}
  /** Preferences accessible in the `compress-files` command */
  export type CompressFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `extract-archive` command */
  export type ExtractArchive = ExtensionPreferences & {}
  /** Preferences accessible in the `file-info` command */
  export type FileInfo = ExtensionPreferences & {}
  /** Preferences accessible in the `checksum` command */
  export type Checksum = ExtensionPreferences & {}
  /** Preferences accessible in the `operation-history` command */
  export type OperationHistory = ExtensionPreferences & {}
  /** Preferences accessible in the `convert-files` command */
  export type ConvertFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `resize-images` command */
  export type ResizeImages = ExtensionPreferences & {}
  /** Preferences accessible in the `remove-image-metadata` command */
  export type RemoveImageMetadata = ExtensionPreferences & {}
  /** Preferences accessible in the `optimize-images` command */
  export type OptimizeImages = ExtensionPreferences & {}
  /** Preferences accessible in the `pdf-toolkit` command */
  export type PdfToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `recognize-text` command */
  export type RecognizeText = ExtensionPreferences & {}
  /** Preferences accessible in the `media-toolkit` command */
  export type MediaToolkit = ExtensionPreferences & {}
  /** Preferences accessible in the `security-privacy` command */
  export type SecurityPrivacy = ExtensionPreferences & {}
  /** Preferences accessible in the `ask-filekit` command */
  export type AskFilekit = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-templates` command */
  export type ManageTemplates = ExtensionPreferences & {}
  /** Preferences accessible in the `create-project` command */
  export type CreateProject = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-workflows` command */
  export type ManageWorkflows = ExtensionPreferences & {}
  /** Preferences accessible in the `run-workflow` command */
  export type RunWorkflow = ExtensionPreferences & {}
  /** Preferences accessible in the `run-automations` command */
  export type RunAutomations = ExtensionPreferences & {}
  /** Preferences accessible in the `import-export-settings` command */
  export type ImportExportSettings = ExtensionPreferences & {}
  /** Preferences accessible in the `open-in-git-client` command */
  export type OpenInGitClient = ExtensionPreferences & {}
  /** Preferences accessible in the `smart-organize` command */
  export type SmartOrganize = ExtensionPreferences & {}
  /** Preferences accessible in the `compare-sync` command */
  export type CompareSync = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-organize-rules` command */
  export type ManageOrganizeRules = ExtensionPreferences & {}
  /** Preferences accessible in the `find-duplicates` command */
  export type FindDuplicates = ExtensionPreferences & {}
  /** Preferences accessible in the `analyze-folder` command */
  export type AnalyzeFolder = ExtensionPreferences & {}
  /** Preferences accessible in the `clean-up-storage` command */
  export type CleanUpStorage = ExtensionPreferences & {}
  /** Preferences accessible in the `select-files` command */
  export type SelectFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `format-data` command */
  export type FormatData = ExtensionPreferences & {}
  /** Preferences accessible in the `compare-files` command */
  export type CompareFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `directory-tree` command */
  export type DirectoryTree = ExtensionPreferences & {}
  /** Preferences accessible in the `search-in-files` command */
  export type SearchInFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `transform-text` command */
  export type TransformText = ExtensionPreferences & {}
  /** Preferences accessible in the `project-inspector` command */
  export type ProjectInspector = ExtensionPreferences & {}
  /** Preferences accessible in the `export-project-context` command */
  export type ExportProjectContext = ExtensionPreferences & {}
  /** Preferences accessible in the `checksum-manifest` command */
  export type ChecksumManifest = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-tags` command */
  export type ManageTags = ExtensionPreferences & {}
  /** Preferences accessible in the `search-files` command */
  export type SearchFiles = ExtensionPreferences & {}
  /** Preferences accessible in the `finder-windows` command */
  export type FinderWindows = ExtensionPreferences & {}
  /** Preferences accessible in the `go-to-folder` command */
  export type GoToFolder = ExtensionPreferences & {}
  /** Preferences accessible in the `drives` command */
  export type Drives = ExtensionPreferences & {}
  /** Preferences accessible in the `quick-look` command */
  export type QuickLook = ExtensionPreferences & {}
  /** Preferences accessible in the `change-dates` command */
  export type ChangeDates = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `filekit-home` command */
  export type FilekitHome = {}
  /** Arguments passed to the `new-file` command */
  export type NewFile = {}
  /** Arguments passed to the `quick-new-file` command */
  export type QuickNewFile = {
  /** notes.md */
  "name": string
}
  /** Arguments passed to the `new-from-clipboard` command */
  export type NewFromClipboard = {
  /** Name (optional) */
  "name": string
}
  /** Arguments passed to the `new-from-clipboard-as` command */
  export type NewFromClipboardAs = {}
  /** Arguments passed to the `new-folder` command */
  export type NewFolder = {
  /** Name (optional) */
  "name": string
}
  /** Arguments passed to the `undo-last-operation` command */
  export type UndoLastOperation = {}
  /** Arguments passed to the `diagnostics` command */
  export type Diagnostics = {}
  /** Arguments passed to the `file-actions` command */
  export type FileActions = {}
  /** Arguments passed to the `organize-toolkit` command */
  export type OrganizeToolkit = {}
  /** Arguments passed to the `finder-toolkit` command */
  export type FinderToolkit = {}
  /** Arguments passed to the `developer-toolkit` command */
  export type DeveloperToolkit = {}
  /** Arguments passed to the `automation-toolkit` command */
  export type AutomationToolkit = {}
  /** Arguments passed to the `copy-path` command */
  export type CopyPath = {}
  /** Arguments passed to the `copy-relative-path` command */
  export type CopyRelativePath = {}
  /** Arguments passed to the `copy-filename` command */
  export type CopyFilename = {}
  /** Arguments passed to the `copy-file-contents` command */
  export type CopyFileContents = {}
  /** Arguments passed to the `cut-files` command */
  export type CutFiles = {}
  /** Arguments passed to the `paste-here` command */
  export type PasteHere = {}
  /** Arguments passed to the `duplicate-files` command */
  export type DuplicateFiles = {}
  /** Arguments passed to the `copy-to` command */
  export type CopyTo = {}
  /** Arguments passed to the `move-to` command */
  export type MoveTo = {}
  /** Arguments passed to the `open-in-terminal` command */
  export type OpenInTerminal = {}
  /** Arguments passed to the `open-in-editor` command */
  export type OpenInEditor = {}
  /** Arguments passed to the `manage-favorite-folders` command */
  export type ManageFavoriteFolders = {}
  /** Arguments passed to the `batch-rename` command */
  export type BatchRename = {}
  /** Arguments passed to the `compress-files` command */
  export type CompressFiles = {}
  /** Arguments passed to the `extract-archive` command */
  export type ExtractArchive = {}
  /** Arguments passed to the `file-info` command */
  export type FileInfo = {}
  /** Arguments passed to the `checksum` command */
  export type Checksum = {}
  /** Arguments passed to the `operation-history` command */
  export type OperationHistory = {}
  /** Arguments passed to the `convert-files` command */
  export type ConvertFiles = {}
  /** Arguments passed to the `resize-images` command */
  export type ResizeImages = {}
  /** Arguments passed to the `remove-image-metadata` command */
  export type RemoveImageMetadata = {}
  /** Arguments passed to the `optimize-images` command */
  export type OptimizeImages = {}
  /** Arguments passed to the `pdf-toolkit` command */
  export type PdfToolkit = {}
  /** Arguments passed to the `recognize-text` command */
  export type RecognizeText = {}
  /** Arguments passed to the `media-toolkit` command */
  export type MediaToolkit = {}
  /** Arguments passed to the `security-privacy` command */
  export type SecurityPrivacy = {}
  /** Arguments passed to the `ask-filekit` command */
  export type AskFilekit = {}
  /** Arguments passed to the `manage-templates` command */
  export type ManageTemplates = {}
  /** Arguments passed to the `create-project` command */
  export type CreateProject = {}
  /** Arguments passed to the `manage-workflows` command */
  export type ManageWorkflows = {}
  /** Arguments passed to the `run-workflow` command */
  export type RunWorkflow = {}
  /** Arguments passed to the `run-automations` command */
  export type RunAutomations = {}
  /** Arguments passed to the `import-export-settings` command */
  export type ImportExportSettings = {}
  /** Arguments passed to the `open-in-git-client` command */
  export type OpenInGitClient = {}
  /** Arguments passed to the `smart-organize` command */
  export type SmartOrganize = {}
  /** Arguments passed to the `compare-sync` command */
  export type CompareSync = {}
  /** Arguments passed to the `manage-organize-rules` command */
  export type ManageOrganizeRules = {}
  /** Arguments passed to the `find-duplicates` command */
  export type FindDuplicates = {}
  /** Arguments passed to the `analyze-folder` command */
  export type AnalyzeFolder = {}
  /** Arguments passed to the `clean-up-storage` command */
  export type CleanUpStorage = {}
  /** Arguments passed to the `select-files` command */
  export type SelectFiles = {}
  /** Arguments passed to the `format-data` command */
  export type FormatData = {}
  /** Arguments passed to the `compare-files` command */
  export type CompareFiles = {}
  /** Arguments passed to the `directory-tree` command */
  export type DirectoryTree = {}
  /** Arguments passed to the `search-in-files` command */
  export type SearchInFiles = {}
  /** Arguments passed to the `transform-text` command */
  export type TransformText = {}
  /** Arguments passed to the `project-inspector` command */
  export type ProjectInspector = {}
  /** Arguments passed to the `export-project-context` command */
  export type ExportProjectContext = {}
  /** Arguments passed to the `checksum-manifest` command */
  export type ChecksumManifest = {}
  /** Arguments passed to the `manage-tags` command */
  export type ManageTags = {}
  /** Arguments passed to the `search-files` command */
  export type SearchFiles = {
  /** name or tag:Red */
  "query": string
}
  /** Arguments passed to the `finder-windows` command */
  export type FinderWindows = {}
  /** Arguments passed to the `go-to-folder` command */
  export type GoToFolder = {}
  /** Arguments passed to the `drives` command */
  export type Drives = {}
  /** Arguments passed to the `quick-look` command */
  export type QuickLook = {}
  /** Arguments passed to the `change-dates` command */
  export type ChangeDates = {}
}

