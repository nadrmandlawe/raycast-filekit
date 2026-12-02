# Roadmap

Each version is a usable release on its own.

## v1.0.0: File Creation (this release)

New File, Quick New File, New File from Clipboard (and "as…"), New Folder, Undo, Diagnostics. Safety layer, templates, favorites, recents, CI.

## v1.1.0: File Actions

- Unified **File Actions** view for the Finder selection (Clipboard / File Management / Developer Tools), plus standalone no-view commands for hotkeys
- Copy Path, Relative Path, Filename, File Contents
- Cut / Paste Here with a versioned cut record (inode and device checks, no moving a folder into itself, copy-verify-then-delete across volumes, failed items kept)
- Duplicate, Copy To…, Move To… with a shared `DestinationPicker` (favorites, recents, open Finder windows)
- Open in Terminal / Editor (`preferredTerminal` preference), Manage Favorite Folders
- Undo for move and copy

## v1.2.0: Advanced File Management

Batch Rename (live preview, two-pass, case-only renames, undo), Compress (`ditto`), safe Extract (rejects path traversal, absolute paths, unsafe symlinks and oversized archives; always into a new folder), File Information, Checksum, history view.

## v1.3.0: File Conversion

`Converter` interface with runtime capability checks (`sips --formats`, `textutil`, `ffmpeg`, `cwebp`), image/document/data/media conversion, resize, metadata removal, image optimisation. Output never overwrites the source.

## v1.4.0: Power User Toolkit

Custom templates, project scaffolds, reusable workflows, settings import and export.
