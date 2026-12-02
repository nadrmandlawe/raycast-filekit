# Commands

FileKit has 59 commands. Every one can get its own hotkey or alias in Raycast Settings → Extensions → FileKit, and any you don't use can be disabled there.

| Command                     | Type    | What it does                                                                                                                                                           |
| --------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FileKit                     | Window  | Every FileKit command, the actions that fit your Finder selection, workflows, pins and recent activity                                                                 |
| New File                    | Window  | Pick a file type and create it in the focused Finder folder                                                                                                            |
| Quick New File              | Instant | Type a filename such as notes.md and create it right away (argument: notes.md)                                                                                         |
| New File from Clipboard     | Instant | Save the clipboard as a file, detecting its type (argument: Name (optional))                                                                                           |
| New File from Clipboard as… | Window  | Save the clipboard as a file, choosing its type                                                                                                                        |
| New Folder                  | Instant | Create a folder in the focused Finder folder (argument: Name (optional))                                                                                               |
| Undo Last FileKit Operation | Instant | Undo the last create, copy, move, or rename if nothing has changed since                                                                                               |
| FileKit Diagnostics         | Window  | Check Finder access, folders, storage, and optional tools                                                                                                              |
| File Actions                | Window  | Every action for the Finder selection in one searchable list                                                                                                           |
| Copy Path                   | Instant | Copy the full paths of the selected Finder items                                                                                                                       |
| Copy Relative Path          | Instant | Copy paths relative to the git project root                                                                                                                            |
| Copy Filename               | Instant | Copy the names of the selected Finder items                                                                                                                            |
| Copy File Contents          | Instant | Copy the text of the selected files                                                                                                                                    |
| Cut Files                   | Instant | Mark the selected items to move with Paste Here                                                                                                                        |
| Paste Here                  | Instant | Move cut items into the focused Finder folder                                                                                                                          |
| Duplicate Files             | Instant | Duplicate the selected items next to themselves                                                                                                                        |
| Copy to…                    | Window  | Copy the selected items to a favorite, recent, or open folder                                                                                                          |
| Move to…                    | Window  | Move the selected items to a favorite, recent, or open folder                                                                                                          |
| Open in Terminal            | Instant | Open the selected folder in your terminal                                                                                                                              |
| Open in Editor              | Instant | Open the selected items in your editor                                                                                                                                 |
| Manage Favorite Folders     | Window  | Folders shown first in Copy To and Move To                                                                                                                             |
| Batch Rename                | Window  | Rename the selected items with find and replace, numbering, case and extension rules                                                                                   |
| Compress to Zip             | Instant | Zip the selected items next to them                                                                                                                                    |
| Extract Archive             | Instant | Safely extract the selected zip or tar archives into a new folder                                                                                                      |
| File Info                   | Window  | Size, kind, dates, dimensions and permissions of the selected items                                                                                                    |
| Calculate Checksum          | Window  | MD5, SHA-1, SHA-256 and SHA-512, compared with a copied checksum                                                                                                       |
| FileKit History             | Window  | Recent FileKit operations, each with Undo                                                                                                                              |
| Convert Files               | Window  | Convert images, documents, data, audio and video, using built-in macOS tools                                                                                           |
| Resize Images               | Window  | Scale the selected images to a maximum size                                                                                                                            |
| Remove Image Metadata       | Instant | Save copies of the selected images without GPS, camera and other metadata                                                                                              |
| Optimize Images             | Instant | Save smaller copies of the selected JPEG, HEIC or AVIF images                                                                                                          |
| PDF Toolkit                 | Window  | Merge, split, extract, rotate and compress PDFs, recognize text, protect with a password, add watermarks and page numbers, and turn images into PDFs, all on your Mac. |
| Recognize Text              | Window  | Reads the text in selected images and PDFs, or in a screenshot on the clipboard, with Apple Vision on your Mac.                                                        |
| Manage File Templates       | Window  | Create your own file types and starter content for New File                                                                                                            |
| Create Project              | Window  | Start a new project folder from a built-in or saved project template                                                                                                   |
| Manage Workflows            | Window  | Build reusable chains of steps such as resize, rename, zip and move                                                                                                    |
| Run Workflow                | Window  | Run a saved workflow on the selected Finder items                                                                                                                      |
| Import & Export Settings    | Window  | Back up or move your templates, workflows and favorite folders                                                                                                         |
| Open in Git Client          | Instant | Open the git project of the selection in Tower, Fork, GitHub Desktop or your chosen client                                                                             |
| Smart Organize              | Window  | Preview and sort a folder by type, date or your own rules, with Undo                                                                                                   |
| Manage Organize Rules       | Window  | Create and edit reusable rules for Smart Organize                                                                                                                      |
| Find Duplicates             | Window  | Find files with identical contents and clear out the extra copies                                                                                                      |
| Analyze Folder              | Window  | See what takes up space: contents, kinds, extensions, largest and oldest files                                                                                         |
| Storage Cleanup             | Window  | Find large files, old files and empty folders, and review them before removing                                                                                         |
| Select Files                | Window  | Find files by kind, name, size or age, then act on all of them                                                                                                         |
| Format & Validate Data      | Window  | Validate, format, minify or sort JSON, YAML and XML files with a preview                                                                                               |
| Compare Files               | Window  | Diff two selected files, or one file with the clipboard                                                                                                                |
| Directory Tree              | Window  | A tree of the folder that respects .gitignore, to copy or save as TREE.md                                                                                              |
| Search in Files             | Window  | Find text or a pattern in the selected files or folder and open it in your editor                                                                                      |
| Transform Text Files        | Window  | Line endings, BOM, trailing spaces, UTF-8, Base64, counts, split and merge                                                                                             |
| Project Inspector           | Window  | Languages, lines of code and dependencies of a project, plus snapshots                                                                                                 |
| Checksum Manifest           | Window  | Create or verify a SHA256SUMS file                                                                                                                                     |
| Manage Tags                 | Window  | Add, remove and find Finder tags on the selection, with Undo                                                                                                           |
| Search Files                | Window  | Spotlight search by name, tag, kind, extension, folder or date (argument: name or tag:Red)                                                                             |
| Finder Windows              | Window  | Switch between, close, or move the selection into open Finder windows                                                                                                  |
| Go to Folder                | Window  | Point Finder at a favorite, recent or typed folder                                                                                                                     |
| Drives                      | Window  | Mounted drives with free space; open, analyze or eject                                                                                                                 |
| Quick Look Selection        | Instant | Preview the selected Finder items with Quick Look                                                                                                                      |
| Change File Dates           | Window  | Set the created or modified date of the selection, with Undo                                                                                                           |

## Preferences

| Preference                      | What it controls                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Default Folder                  | Used when no Finder window is open. Leave empty for the Desktop.                                                          |
| After Creating                  | What to do with a new file                                                                                                |
| Default Filename                | Base name for new files                                                                                                   |
| Default File Type               | Used by Quick New File when the name has no extension. New File can change it with ⌘⇧D.                                   |
| Include starter content         | Fill new files with a minimal template                                                                                    |
| Terminal                        | Terminal for Open in Terminal. Leave empty to use an installed terminal such as Ghostty or iTerm, else Terminal.          |
| Code Editor                     | For Open in Editor and for opening new code files. Leave empty to use an installed editor such as Cursor, VS Code or Zed. |
| Text & Markdown Editor          | For .txt, .md and other text files. Leave empty to use the Code Editor or the system default.                             |
| Image Editor                    | For Open in Image Editor and new images. Leave empty for the system default (Preview).                                    |
| Git Client                      | For Open in Git Client. Leave empty to use an installed client such as Tower, Fork or GitHub Desktop.                     |
| New File List                   | Show the Favorites section                                                                                                |
| Show recently used types        | Show the Recently Used section                                                                                            |
| When a Name Exists              | FileKit never overwrites silently                                                                                         |
| Safety                          | Ask before moving anything to the Trash                                                                                   |
| Keep operation history for Undo | Stores paths and file metadata only, never contents                                                                       |
| History Size                    | Operations to remember (10–1000)                                                                                          |
| Extra File Types                | Comma-separated extensions to add as empty types, for example: astro, vue, lua                                            |
| Extra Tool Folders              | Colon-separated folders to search for command-line tools                                                                  |
| Extract Size Limit (GB)         | Archives that would expand beyond this are refused                                                                        |
| Image Quality                   | 1–100, used for JPEG, HEIC, AVIF, WebP and Optimize                                                                       |
