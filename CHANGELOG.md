# File Kit Changelog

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
