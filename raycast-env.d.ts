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
  /** Editor - App that opens new files. Leave empty for the system default. */
  "defaultEditor"?: import("@raycast/api").Application,
  /** New File List - Show the Favorites section */
  "showFavorites": boolean,
  /** undefined - Show the Recently Used section */
  "showRecents": boolean,
  /** When a Name Exists - File Kit never overwrites silently */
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
  "extraExecutablePaths"?: string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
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
}

declare namespace Arguments {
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
}

