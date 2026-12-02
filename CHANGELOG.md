# File Kit Changelog

## [v1.1.0] - {PR_MERGE_DATE}

### Added

- File Actions: one searchable list of every action for the Finder selection, grouped into Clipboard, File Management and Developer Tools
- Copy Path, Copy Relative Path (from the git root), Copy Filename and Copy File Contents, plus shell-quoted, ~, stem and parent-folder variants in File Actions
- Cut Files and Paste Here, with File Kit's own cut list that is separate from the system clipboard
- Duplicate Files (Finder-style "copy" names), Copy to… and Move to… with favorite, open, recent and standard folders, or a typed path
- Rename… for a single item, including case-only renames
- Open in Terminal (a Terminal preference; Ghostty gets its working directory) and Open in Editor
- Manage Favorite Folders
- Undo now also covers copies, duplicates, moves and renames

### Notes

- Moves claim the destination name first and never replace anything. Across disks, File Kit copies, verifies the copy, and only then removes the original.
- Paste Here checks that each cut item is still the same item (inode and device). Items that fail stay cut. A folder can't be moved into itself, including through a symlink.
- Undo moves an item back only if it is unchanged and its old location is still free. A copied folder must be unchanged inside as well.

## [v1.0.0] - {PR_MERGE_DATE}

### Added

- New File: pick from 38 built-in types in nine categories, with Favorites (⌘F), Recently Used, and a default type (⌘⇧D). ↵ creates immediately; ⌘↵ opens options for name, starter content, and folder
- Quick New File: type `notes.md`, `Dockerfile`, or `.env` and it is created right away
- New File from Clipboard, which detects copied files, screenshots, HTML, JSON, links (as `.webloc`), Markdown, and plain text
- New File from Clipboard as…, to override the detected type, with a preview
- New Folder
- Undo Last File Kit Operation, which moves an unchanged created item to the Trash
- File Kit Diagnostics
- Conflict policies: Keep Both (default), Skip, Ask, Replace (the old file goes to the Trash)

### Notes

- Files are created with exclusive creation, so an existing file is never overwritten silently.
- The default folder is used only when no Finder window is open or the window shows a special view such as Recents. A denied Finder permission or a missing folder is reported, and nothing is created.
- The operation history stores paths and file metadata only, never contents.
- Scripts and app-like files are revealed instead of opened, so nothing runs by accident. Clipboard files are never made executable.
