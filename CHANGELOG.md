# FileKit Changelog

## [v2.11.0] - {PR_MERGE_DATE}

### Added

- **Document → PDF**: Word, RTF, OpenDocument, Word 97, web archives, HTML, Markdown and plain text become paginated PDFs with selectable text, on your default paper size, using macOS itself. In Convert Files, File Actions (Convert to PDF) and workflow steps. Remote images, scripts and stylesheets are never loaded

### Changed

- **Run FileKit Automations is off by default**, so nothing runs in the background until you need it. Saving an automation tells you to turn it on, with a button to FileKit's settings, and the Automate form shows whether background runs are on

## [v2.10.0] - {PR_MERGE_DATE}

### Added

- **Toolkits**: related commands are grouped under one name, like PDF Toolkit. **Organize Toolkit**, **Finder Toolkit**, **Developer Toolkit** and **Workflows & Automation** open every tool in place, so Raycast's root search shows only the main commands
- Media Toolkit and Security & Privacy are on by default; Copy to…, Move to…, Smart Organize, Compare & Sync, FileKit History and New File from Clipboard move into toolkits
- Media Toolkit gains Resize, Optimize and Remove All Metadata, and with ffmpeg its tools also take MKV, WebM, AVI, OGG, Opus and other formats
- Every tool in PDF Toolkit, Media Toolkit and Security & Privacy has its own icon in the FileKit style

### Fixed

- **Quick Look** now previews in Raycast's Quick Look panel (PDFs, images, video, documents and folders) instead of starting a separate qlmanage app that often showed nothing for files
- **Merge Clips** works when clips have different sizes (they're fitted to the first one) or no sound (silence is added)
- **Edit Tags** keeps artist, album and the rest in AIFF files, not just the title

### Quality

- ffmpeg is tested end to end: every video and audio conversion, ten input containers, progress, cancelling, never overwriting, frame rate, merging, loudness, waveforms, tags and cover art in five formats, and Undo

## [v2.9.0] - {PR_MERGE_DATE}

### Improved

- **Damaged data is recovered**: if stored settings, history or presets can't be read (damaged, saved by a newer FileKit, or no longer valid), FileKit starts that part fresh, keeps the original aside and says so, instead of quietly overwriting it
- **Find Duplicates** is faster on folders with many small files: they're hashed once instead of twice
- Shared messages come from one string table, ready for translation (English only for now)

### Quality

- Every command opens: a test renders each command's first screen and loads every background command and AI tool
- Randomized tests check that renames never collide, moves never lose a file, and mirror syncs keep every replaced file
- Core coverage raised to 95% of lines and enforced in CI, now across the PDF, media, search, security, sync and intelligence engines
- Startup is measured per command in fresh processes and enforced in CI: the slowest command loads in about 33 ms (target 300 ms)
- A 100,000-file stress test (`npm run stress`) for scanning, analysis, search, comparison and duplicates

## [v2.8.0] - {PR_MERGE_DATE}

### Added

- **Export Project Context** for AI assistants: Markdown, text, XML or JSON, a file tree and a token estimate; follows .gitignore and leaves out secrets, dependencies, build output, lockfiles and binaries
- **Replace in Files** across a project with a per-file preview, backups and Undo
- **Project Insights**: code statistics with comments and blank lines, the largest files, a health checklist, git branch and changes, and a Mermaid structure diagram
- **Copy Git Link**, **Copy Git Permalink** and **Open Repository in Browser** (GitHub, GitLab, Bitbucket)
- **Compare .env Files** (values never shown), **Compare Configurations** (JSON and YAML drift), **Inspect Infrastructure File** (Dockerfile, Compose, Kubernetes, Terraform) and **Analyze Log** (levels, timeline, frequent messages, JSON lines to CSV)

### Notes

- Folder structure comparison is Compare Folders (v2.5); duplicate code files are found by Find Duplicates

## [v2.7.0] - {PR_MERGE_DATE}

### Added

- **Automations**: run a workflow on new files in a folder, or on a schedule. A background command checks every 10 minutes (polling, not a live watcher), waits for downloads to finish, refuses Trash steps unless approved, and records every run in Workflow History with Roll Back
- **Raycast AI tools**: inspect a folder, search files, compare folders, preview organizing and batch renames (read-only), list and check workflows, and run a workflow after you confirm
- **Deep links with inputs and files**: Run Workflow accepts input values and file paths from links, Quicklinks and Shortcuts; Copy Deeplink with Inputs
- **Export as Script**: a .command file that runs a workflow on the files you pass it
- Workflow reports as JSON; importing several shared files at once

### Fixed

- Plans saved from Ask FileKit were dropped when workflows were reloaded

### Notes

- An MCP server for coding agents is designed (docs/mcp.md) but planned for FileKit 3.0

## [v2.6.0] - {PR_MERGE_DATE}

### Added

- **Ask FileKit**: describe what to do in plain words and get a plan built from FileKit's own steps (move, copy, convert, rename, zip, Review folder, checksums, plus Find Duplicates and Analyze Folder). Preview every change, run it, undo it, or save it as a workflow
- **Smart Rename**, **Suggest Folders** and **Summarize** in File Actions
- **Intelligence** preference: built-in rules (default, offline), Ollama on this Mac, Raycast AI, or any OpenAI-compatible service

### Safety and privacy

- AI only proposes. Every plan is validated: unknown steps, deleting, commands and folders outside your home and connected drives are refused, and nothing runs before you confirm
- Online providers see file names only unless you allow file contents in preferences, and FileKit asks before the first request leaves your Mac

## [v2.5.0] - {PR_MERGE_DATE}

### Added

- **Compare & Sync** (on by default): compare two folders by size and date or by contents, with counters for identical, new, changed, newer in destination, only in destination and needs review
- Sync modes: **Update**, **Add only**, **Mirror**, and **Two-way**. Two-way remembers the last sync, so it can tell deletions from new files and flags files changed on both sides
- A preview before anything happens; exclude items, keep both copies or use the source for conflicts, and compare two text files side by side
- **Safe by design**: replaced and removed items are moved into `.FileKit Versions` instead of being overwritten or deleted, and Undo reverses a sync. Copies keep their dates, so an interrupted sync finishes when run again
- **Profiles** for backups, plus **Verify by Contents** and **Restore from Destination**; profiles are part of backups
- Compare Folders (two folders selected) and Sync This Folder To… in File Actions

### Not included

- Snapshot manifests; use Checksum Manifest or Verify by Contents instead

## [v2.4.0] - {PR_MERGE_DATE}

### Added

- **Security & Privacy** command, also in File Actions:
  - **Secure Share**: scan for secrets (stops if any are found), remove metadata, verify nothing personal is left, add SHA256SUMS, and encrypt
  - **Encrypt to Disk Image** (AES-256 .dmg) and **Open Encrypted Disk Image**
  - **Privacy Report** and **Remove Metadata** (clean copies): location, camera, author, title, download source, quarantine flag, tags and Finder comments
  - **Scan for Secrets** and **Scan for Personal Data**, with masked previews and Open at Line
  - **Redact** text files and PDFs; redacted PDF pages are flattened so no text survives
  - **Permissions** presets, undoable
  - **Code Signature** for apps, tools, disk images and installers
- Undo restores permissions, not just tags, dates and comments

### Security notes

- Passwords are passed to macOS on standard input only, never stored or logged
- No password-protected zip (weak encryption, password exposed to other programs) and no "secure delete" (not possible to guarantee on SSDs)

## [v2.3.0] - {PR_MERGE_DATE}

### Added

- **Advanced Search** in Search Files: combine conditions with all or any across several folders, by name (or pattern), extension, kind, size, modified and created dates, contents (text files and PDFs), tags, path, checksum, and names inside zip and tar archives. It uses Spotlight when it can and scans the folders when Spotlight can't answer, such as for patterns, paths, folders it doesn't index, or an empty Spotlight result
- **Saved Searches**: save a search, run it from Search Files, or save it as a **Finder Smart Folder**. Saved searches are part of backups
- Results act like a selection: the count and total size, File Actions on all results, Select in Finder, copy paths, and **export as CSV, JSON or Markdown**
- **Find Similar Files** for a folder: visually similar images, similar names, identical folders (confirmed by contents), and broken symbolic links, each with Review folder and Trash actions
- Advanced Search in This Folder in File Actions

### Not included

- A private search index: Spotlight already indexes most folders, and FileKit scans the rest on demand

## [v2.2.0] - {PR_MERGE_DATE}

### Added

- **Media Toolkit**: edit images, video and audio on your Mac
  - Images: rotate and flip, crop to a ratio (square, 4:5, 16:9, story or custom), borders, thumbnails, text watermarks, contact sheets, color palettes (copy as hex, CSS or JSON), photo info with camera, exposure and a map link, and Remove Location, which strips GPS but keeps the rest
  - Video: trim and split without re-encoding, compress or resize from 480p to 4K (H.264 or HEVC) with an estimated size, extract frames or a thumbnail, remove the audio track, codec and track info
  - Audio: trim, split, change bit rate, extract cover art, tags and track info
  - With ffmpeg: normalize volume, merge clips or audio, change frame rate, edit tags and cover art (undoable), waveform images
- **Presets**: save any image, video or audio setting and run it again on a new selection; presets are part of backups and shared workflows
- **Rename by metadata**: Batch Rename and workflows can use `{taken}`, `{width}`, `{height}`, `{camera}`, `{artist}`, `{album}`, `{title}` and `{duration}`, read from the files themselves
- File Actions and Home offer Media Toolkit and Media Info for images, video and audio

## [v2.1.0] - {PR_MERGE_DATE}

### Added

- **PDF Toolkit**: for the PDFs you select, merge, split (every N pages or by ranges), extract, delete, reorder and rotate pages; compress; convert pages to PNG or JPEG; extract or copy text; protect with a password or remove one; add a watermark or page numbers; edit the title, author, subject and keywords; compare the text of two PDFs; and list form fields. For images: Images to PDF, with page size, margins and order
- **Recognize Text (OCR)** with Apple Vision, on your Mac: for images, scanned PDFs and screenshots on the clipboard, in 16 languages or automatic. Turn scans into searchable PDFs you can select and search
- Password-protected PDFs can be unlocked for the session. Passwords go to macOS privately and are never stored or logged
- File Actions and Home offer PDF Toolkit, Merge PDFs, Images to PDF and Recognize Text when they fit the selection
- Ghostscript is detected as an optional tool for stronger compression

### Notes

- Every PDF operation creates a new file and can be undone. Edit Details changes the file itself and keeps the original for Undo
- Built-in compression re-encodes scanned and image-only pages and keeps text pages unchanged; copies that wouldn't be smaller are discarded
- Watermarks, page numbers and searchable PDFs redraw each page, so links and form fields aren't kept in those copies

## [v2.0.1] - {PR_MERGE_DATE}

### Changed

- Only the main commands are on by default, so Raycast's root search stays tidy: FileKit, New File, Quick New File, New File from Clipboard, New Folder, File Actions, Copy Path, Copy to, Move to, Batch Rename, Convert Files, Smart Organize, Search Files, Undo and History. All other commands stay reachable from Home and File Actions, and you can turn any of them on in Raycast Settings → Extensions → FileKit
- Home explains how to turn a command on if Raycast won't launch it while it's off

### Fixed

- Names that macOS treats as the same, such as an accented letter typed on the keyboard and the same letter in a file from another system, are now recognised as a clash when planning renames, moves and organizing, instead of failing when the move runs
- Tested on case-sensitive volumes: a file whose name differs only by case is never replaced

## [v2.0.0] - {PR_MERGE_DATE}

### Added

- **FileKit Home**: one place for every command, workflow and action. It suggests the actions that fit your Finder selection (organize a folder, convert images, format a JSON file…), shows your pins, recently used items and recent activity with Undo, and filters by Create, Manage, Convert, Organize, Develop, Automate, Analyze, Metadata and Settings
- First-run welcome in Home: a short tour, a Finder access check and default-apps setup
- Pin anything to Home (⌘⇧P), and create a Quicklink or copy a deeplink for any command or workflow
- Full Backup: settings plus recent places and tags, Home pins, and operation and workflow history
- Share Workflows and Share Templates: export just those as a file others can import; shared files always merge

### Changed

- Every selection action is defined once in a central action registry with providers, used by File Actions, Home and Select Files
- Import & Export Settings offers Export Settings, Full Backup, Share Workflows and Share Templates

### Compatibility

- Settings, templates, workflows, rules and history from every release since v1.0 load unchanged; this is checked by tests with stored data from each version. Standalone commands and their hotkeys are unchanged.

## [v1.9.0] - {PR_MERGE_DATE}

### Added

- Diagnostics: Save Report to Downloads, and Run Again now also refreshes the cached tool detection
- Documentation: a generated command reference (`docs/commands.md`), keyboard shortcut conventions (`docs/shortcuts.md`), performance targets and results (`docs/performance.md`) and a store release checklist with screenshot plan and command visibility advice (`docs/store.md`)

### Changed

- Converter tool detection is cached for a day instead of running on every Convert
- File names with a dotted part that contains a space ("a.txt link", "v1.0 final") are no longer treated as having an extension

### Quality

- Safety audit test: any raw filesystem write outside the reviewed modules, any `writeFile` without exclusive creation, any shell execution or direct subprocess call fails the build
- Stored-data fixtures from every release (v1.0 to v1.8) are loaded in tests, including damaged and future-version data
- Coverage is measured in CI, with at least 90% of lines in the filesystem, operation, rename, archive, organize, scan and workflow engines (currently 91.8%)
- `npm run measure:startup` loads every built command and fails above 500 ms (slowest is about 0.1 s)
- 0 known vulnerabilities in dependencies (`npm audit`)

## [v1.8.0] - {PR_MERGE_DATE}

### Added

- Manage Tags: add, remove and find Finder tags on the selection, with recent tags and Undo
- Search Files: Spotlight search by name, `tag:`, `kind:`, `ext:`, `in:`, `days:` and `contents:yes`, with Quick Look and File Actions on any result
- Finder Windows: bring a window to the front, close it, or move or copy the selection into it
- Go to Folder: point Finder at a favorite, suggested, recent or typed folder
- Drives: mounted volumes with free space, open, analyze and eject
- Quick Look Selection and Change File Dates (created and modified, with Undo)
- File Actions: Tags, Change Dates, Finder Comment, Make Alias, Make Symbolic Link, Reveal for AirDrop, Quick Look
- File Info shows tags, comment, owner and group, ACL entries and extended attributes

### Notes

- macOS has no scriptable AirDrop send, so Reveal for AirDrop opens the AirDrop window with the items revealed for dragging.
- Finder comments and aliases use Finder automation; tags and dates use Foundation directly.

## [v1.7.0] - {PR_MERGE_DATE}

### Added

- Workflow builder with 13 step types: keep matching files, convert, rename, organize with a rule, compress, copy, move, format data, write SHA256SUMS, write TREE.md, copy result paths, Review folder and Trash
- Conditional steps: any step can apply only to files matching a filter; the rest pass through unchanged
- Error policies per step: stop, skip and continue, or retry twice
- Workflow inputs, asked for when a workflow runs and used as `{input.key}`, plus `{date}`, `{time}`, `{year}` and `{month}` in names and folders
- Dry Run shows exactly what every step would receive and produce, without touching a file
- Checks before running (missing rules, undefined inputs, steps with no effect), and an explicit approval for workflows that use the Trash
- Run results with a step-by-step report, Select Results in Finder, and Roll Back, which undoes the whole run newest first
- Run History for the last 50 runs
- Seven templates: Optimize Screenshots, Clean Downloads, Prepare Documents, Developer Backup, Prepare Images for Web, Export Project Structure, Process Data Files
- Deeplinks and Quicklinks that run a workflow on the Finder selection, and import/export of single workflows as JSON
- Parallel conversion for independent files

### Changed

- Saved workflows move to schema version 2 automatically

## [v1.6.0] - {PR_MERGE_DATE}

### Added

- Format & Validate Data: JSON (format with 2/4 spaces or tabs, minify, sort keys), YAML and XML. Errors show the line and column and open in your editor there
- Compare Files: a unified diff of two files, or of one file and the clipboard. Save it as a patch or open both in FileMerge
- Directory Tree: respects .gitignore and skips generated folders; adjust depth, show folders only or hidden files, copy it or save TREE.md
- Search in Files: text, whole word, case-sensitive or regex search through the selection or a folder, skipping binaries and ignored folders. ↵ opens the match at its line in VS Code, Cursor, Zed, Windsurf or VSCodium
- Transform Text Files: convert line endings, trim trailing whitespace, remove the BOM, convert to UTF-8, add a final newline, tabs to spaces; Base64 encode, data URLs and decode; split by lines and merge
- Project Inspector: languages, lines of code and dependencies (package.json, pyproject.toml, requirements.txt, go.mod, Cargo.toml), plus project snapshots (tree, SHA256SUMS and a zip of the tracked files)
- Inspect .env: keys with values hidden until you reveal them, duplicate and empty flags, and .env.example creation
- Checksum Manifest: create or verify SHA256SUMS
- File Info shows the real content type (from the file's bytes, flagging a wrong extension) and text statistics
- All of the above in File Actions

### Notes

- In-place edits keep the original in FileKit's support folder for 30 days, so Undo can restore it.
- Searches and trees skip node_modules, .git, build output and anything in .gitignore.

## [v1.5.0] - {PR_MERGE_DATE}

### Added

- Smart Organize: pick a rule or preset and see exactly what would move where before anything changes. Undo puts every file back and removes the folders it created. It reopens on the last rule you used for that folder (Quick Organize)
- Manage Organize Rules: filters (kind, extension, name, regex, size, age, subfolders) plus a destination template with `{kind}`, `{ext}`, `{EXT}`, `{yyyy}`, `{mm}`, `{mon}`, `{yyyy-mm}`, `{size}`, `{match:1}` and `{parent}`. Presets: By Type, By Month, By Extension, Screenshots by Month, Installers, Archives, Old Files
- Find Duplicates: exact matches by size, then the first and last 64 KB, then SHA-256. Choose which copy to keep, then move the extra copies to the Trash or to a Review folder
- Analyze Folder: size, counts, contents, kinds, extensions, largest and oldest files, drill into subfolders, export as Markdown or CSV
- Storage Cleanup: large files, files untouched for 6 months to 2 years (with Spotlight's last-opened date), and empty folders
- Select Files: find files by kind, name, size or age, then select them in Finder, run File Actions or a workflow on all of them
- Move to Review Folder (`~/FileKit Review/<date>`), an undoable alternative to the Trash
- File Actions offers Smart Organize, Analyze Folder, Find Duplicates and Storage Cleanup for a selected folder
- Organize rules are part of settings import and export
- Quick Look in the new file lists

### Notes

- Scans stream the folder, never follow symlinks, treat apps and other packages as one item, count hard links once, can be cancelled, and stop at 200,000 items.
- Nothing is removed automatically. Every removal shows the items and asks first; the Trash can be restored from Finder, the Review folder with Undo.

## [v1.4.2] - {PR_MERGE_DATE}

### Changed

- Renamed to FileKit
- A new icon for the extension and its own icon for every command, designed for dark mode first with light-mode versions: flat tiles, two-tone glyphs, color-coded by family
- File Actions and History use the command icons; New File tints file types by category

## [v1.4.1] - {PR_MERGE_DATE}

### Added

- Default apps in preferences: Terminal, Code Editor, Text & Markdown Editor, Image Editor and Git Client. Left empty, FileKit detects an installed one (Ghostty, iTerm, Warp…; Cursor, VS Code, Zed…; Tower, Fork, GitHub Desktop…)
- Open in Git Client command, plus Open in Image Editor, Open in Git Client and Open With… in File Actions
- Copy to / Move to: Suggested folders next to the selection, more places, Spotlight folder search as you type, and path browsing (`~/Developer/`, ⌘→ into a folder, ⌘← up)
- Create Project: write your own project templates as text, save any folder as a template, edit them, or customize a built-in one
- File Info and File Actions use the Finder window's folder when nothing is selected
- Diagnostics shows which app each role resolves to, and links to the preferences

### Fixed

- Files from the clipboard got no extension when the suggested name ended in a time such as "18.38.48"
- Copy Relative Path copied "." for a folder that is itself a git project
- Open in Terminal ignored an installed terminal such as Ghostty
- Calculate Checksum failed with an error on folders; folders are now listed as skipped
- "Nothing is selected in Finder" showed as an error with a stack trace instead of a message

## [v1.4.0] - {PR_MERGE_DATE}

### Added

- Manage File Templates: your own file types with starter content, category, exact filename or extension, and an executable option. They appear in New File, Quick New File and New File from Clipboard as…
- Create Project from built-in templates (Node.js + TypeScript, Python package, static website, Go module, shell script tool, notes folder) or your own, with optional `git init`
- Save a text file as a file template, or a folder as a project template, from File Actions
- Manage Workflows and Run Workflow: reusable chains of convert, rename, compress, copy and move steps, also listed in File Actions. Each step is recorded separately, so Undo walks back one step at a time
- Import & Export Settings for templates, project templates, workflows, favorite folders and favorite file types

### Notes

- Project folders are always new. If anything fails, the half-made folder is removed.
- Project templates saved from a folder leave out .git, node_modules, build output, symlinks, binary files and files over 1 MB.
- Workflows remove in-between files they made and used, unless you turn that off or the file changed.
- Imported files are validated entry by entry, exactly like stored data. Raycast preferences aren't part of the export.

## [v1.3.0] - {PR_MERGE_DATE}

### Added

- Convert Files: one list of every conversion the selected files have in common, grouped into Image, Image Tools, Document, Data, Video and Audio
- Images (sips): PNG, JPEG, HEIC, AVIF, TIFF, GIF, BMP and PDF; WebP output with cwebp
- Resize Images, Remove Image Metadata (GPS, camera, EXIF, IPTC, XMP) and Optimize Images (JPEG, HEIC, AVIF)
- Documents: Markdown → HTML, Word or RTF; Word, RTF, ODT and HTML → Markdown; textutil conversions between Word, RTF, ODT, HTML and text
- Data: JSON ↔ YAML, CSV/TSV ↔ JSON, CSV ↔ TSV
- Video with avconvert (built in): MP4, HEVC, 1080p, 720p, extract audio. Audio with afconvert (built in): M4A, WAV, AIFF, FLAC
- With ffmpeg installed: MKV, AVI, WebM and other inputs, WebM and animated GIF output, MP3 and Opus, with a progress percentage
- Image Quality preference
- Conversions show progress and can be cancelled. Their outputs are recorded for Undo

### Notes

- Available conversions come from the tools on this Mac (`sips --formats` and executable lookup), not a fixed list. No external tool is required; ffmpeg and cwebp only add formats.
- Output is written to a hidden temp file and then published next to the source under a free name. The source is never changed.
- Metadata removal re-encodes the pixels with ImageIO and keeps only the orientation. Word conversion keeps structure but not every formatting detail.

## [v1.2.0] - {PR_MERGE_DATE}

### Added

- Batch Rename with live preview: find and replace (plain or regex), name templates with counters, dates and folder names, case styles, prefix and suffix, and extension changes
- Compress to Zip and Extract Archive (zip, tar, tar.gz, tgz, tar.bz2, tar.xz)
- File Info: kind, size (folders counted), dimensions, duration, pages, dates, permissions and owner
- Calculate Checksum: MD5, SHA-1, SHA-256 and SHA-512 in one pass, compared with a checksum on the clipboard
- FileKit History, with Undo for any recorded operation
- Extract Size Limit preference

### Notes

- Batch renames run in two passes through hidden temporary names, so swaps, chains and case-only renames work and nothing is overwritten. Undo restores them the same way.
- Archives are checked before extraction: absolute or `..` paths, special files, hard links that point outside, writing through a symlink, too many entries, and declared sizes over the limit are all refused. Contents go to a hidden folder first and appear under a new name only when done. Symlinks that point outside are removed afterwards.
- An archive with a single top-level folder extracts to that folder, not "name/name".

## [v1.1.0] - {PR_MERGE_DATE}

### Added

- File Actions: one searchable list of every action for the Finder selection, grouped into Clipboard, File Management and Developer Tools
- Copy Path, Copy Relative Path (from the git root), Copy Filename and Copy File Contents, plus shell-quoted, ~, stem and parent-folder variants in File Actions
- Cut Files and Paste Here, with FileKit's own cut list that is separate from the system clipboard
- Duplicate Files (Finder-style "copy" names), Copy to… and Move to… with favorite, open, recent and standard folders, or a typed path
- Rename… for a single item, including case-only renames
- Open in Terminal (a Terminal preference; Ghostty gets its working directory) and Open in Editor
- Manage Favorite Folders
- Undo now also covers copies, duplicates, moves and renames

### Notes

- Moves claim the destination name first and never replace anything. Across disks, FileKit copies, verifies the copy, and only then removes the original.
- Paste Here checks that each cut item is still the same item (inode and device). Items that fail stay cut. A folder can't be moved into itself, including through a symlink.
- Undo moves an item back only if it is unchanged and its old location is still free. A copied folder must be unchanged inside as well.

## [v1.0.0] - {PR_MERGE_DATE}

### Added

- New File: pick from 38 built-in types in nine categories, with Favorites (⌘F), Recently Used, and a default type (⌘⇧D). ↵ creates immediately; ⌘↵ opens options for name, starter content, and folder
- Quick New File: type `notes.md`, `Dockerfile`, or `.env` and it is created right away
- New File from Clipboard, which detects copied files, screenshots, HTML, JSON, links (as `.webloc`), Markdown, and plain text
- New File from Clipboard as…, to override the detected type, with a preview
- New Folder
- Undo Last FileKit Operation, which moves an unchanged created item to the Trash
- FileKit Diagnostics
- Conflict policies: Keep Both (default), Skip, Ask, Replace (the old file goes to the Trash)

### Notes

- Files are created with exclusive creation, so an existing file is never overwritten silently.
- The default folder is used only when no Finder window is open or the window shows a special view such as Recents. A denied Finder permission or a missing folder is reported, and nothing is created.
- The operation history stores paths and file metadata only, never contents.
- Scripts and app-like files are revealed instead of opened, so nothing runs by accident. Clipboard files are never made executable.
