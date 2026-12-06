# Raycast Store Release Checklist

## Before submitting

- [ ] `npm run format:check && npm run lint && npm run typecheck && npm run typecheck:tests && npm run test:coverage && npm run build`
- [ ] `npm run measure:startup` passes (≤ 300 ms)
- [ ] Optional: `npm run stress` (100,000 files)
- [ ] Manual pass in Raycast with `npm run dev` (see the checklist in each CHANGELOG release)
- [ ] `CHANGELOG.md` top entry uses `{PR_MERGE_DATE}`
- [ ] Screenshots in `metadata/` (below)
- [ ] `author` in `package.json` is your Raycast username
- [ ] `npm run publish` (opens a pull request against raycast/extensions)

## Screenshots (metadata/)

Raycast's rules: at most 6, 2000 × 1250 PNG, taken with Raycast's **Capture Window** command (give it a hotkey such as ⌘⇧⌥M, tick **Save to Metadata**) while running `npm run dev`. Use one wallpaper with good contrast for all of them, one theme for all of them, no other apps in the shot, and no personal data (use a demo folder, not your real Downloads or Documents).

Lead with what no other extension does (previewed, chained, undoable file work), then the toolkits:

1. **Workflow run preview**: Workflows & Automation → Run Workflow → "Prepare Images for Web" on about 8 demo photos, on the screen that shows each step before it runs.
2. **FileKit Home**: a demo folder selected in Finder, showing "Suggested for …" and "Recent Activity" with a few operations (rename, convert, move) that can each be undone. Do those operations first so the list is filled.
3. **Ask FileKit**: the plan for "move PDFs older than 30 days to Archive and optimize images larger than 5 MB", with the steps and the file counts.
4. **Smart Organize**: the preview of a messy demo "Downloads" folder (PDFs, images, zips, installers, screenshots) grouped by destination.
5. **Compare & Sync**: a demo project and its backup, with the counters (new, changed, only in backup) and the per-file plan.
6. **PDF Toolkit**: three demo PDFs selected, showing the documents with page counts and the tool icons.

## Which commands to keep visible

17 commands are on by default (`disabledByDefault` in package.json): FileKit (Home), New File, Quick New File, New Folder, Undo Last FileKit Operation, File Actions, Organize Toolkit, Finder Toolkit, Developer Toolkit, Workflows & Automation, Copy Path, Batch Rename, Convert Files, PDF Toolkit, Media Toolkit, Security & Privacy, and Search Files. The other 52 are off by default and grouped into toolkits (Organize, Finder, Developer, Workflows & Automation, plus the PDF, Media and Security toolkits), which open them in place. Run FileKit Automations, the background runner, is off too: saving the first automation tells people to turn it on, so nothing runs in the background before it is needed, so they work without being turned on. People can still turn any of them on in Raycast Settings → Extensions → FileKit to give it a hotkey. Tests in `tests/unit/home.test.ts` and `tests/unit/toolkits.test.ts` pin this list and check every hidden command belongs somewhere.

## Overlap with Store extensions (read before submitting)

Raycast rejects a new extension when "there is an extension on our Store providing very similar value" and asks authors to contribute to it instead ([guidelines](https://manual.raycast.com/extensions-guidelines)). FileKit touches many areas that single-purpose extensions already cover, so a reviewer will very likely ask about this. Checked against the Store on 2026-12-06:

| FileKit area                   | Similar Store extensions                                       |
| ------------------------------ | -------------------------------------------------------------- |
| New File, templates            | Easy New File, Finder Utilities, Finder File Actions           |
| Copy Path                      | Copy Path                                                      |
| Copy to / Move to              | Finder File Actions, Folder Search, Files Shelf                |
| Batch Rename                   | Regex Batch Renamer, Slugify File / Folder Names, Files Shelf  |
| Organize, duplicates, cleanup  | File Tidy, Folder Organizer, File Organizer, Downloads Manager |
| Compress / Extract             | Archiver                                                       |
| Images                         | Image Modification, ImageOptim, Zipic, Compresto               |
| Video and audio                | Media Converter, Video Converter, FFmpeg                       |
| PDF                            | PDF Tools, iLovePDF, Compress PDF                              |
| Text recognition               | ScreenOCR, Easy OCR                                            |
| Compare & Sync                 | Sync Folders                                                   |
| File Info, metadata, checksums | File Info, Exif Viewer, Checksum                               |
| Export Project Context         | Project Code to Text                                           |
| File browsing, Quick Look      | File Manager                                                   |

What none of them has, and what can't be added to any one of them, is the shared engine: one undo history across every operation, workflows whose steps come from every area (and run on a schedule, a watched folder, a deeplink or from Raycast AI), and plans shown before anything changes. The individual tools are the building blocks of those workflows, which is why they live in one extension. The case only holds if the submission leads with it, so:

- The Store description, README and first screenshots lead with workflows, previews and undo, not with the list of tools.
- Overlapping single-purpose commands are off by default and grouped into toolkits, so FileKit doesn't crowd root search with near-copies of other extensions' commands.
- Answer the overlap question up front in the pull request (draft below) instead of waiting for the review comment.

Expect the reviewer may still ask for some parts to go elsewhere. The parts that most resemble one existing extension, and could be dropped from the first submission without hurting the workflow story, are Copy Path (Copy Path), Export Project Context (Project Code to Text) and the PDF page operations (PDF Tools). Decide before submitting whether you'd accept that.

### Pull request description (draft)

> **FileKit: file work you can preview, chain and undo**
>
> FileKit runs file operations on the Finder selection and chains them into workflows: for example resize → remove location → zip → move, or "organize PDFs older than 30 days into Archive". Every operation shows a preview first, never overwrites, and goes into one history, so anything FileKit did can be undone, whichever tool did it.
>
> **Overlap with existing extensions.** Some building blocks overlap with single-purpose extensions (for example Easy New File, Regex Batch Renamer, File Tidy, Archiver, Image Modification, PDF Tools, Sync Folders). FileKit's value is the engine they share, which can't be contributed to any one of them:
>
> - one undo history across creating, renaming, moving, converting, organizing, syncing and editing, which checks files are unchanged before restoring;
> - workflows whose steps come from all of these areas, run on the selection, a schedule, a watched folder, a deeplink or Raycast AI (`@filekit`), and can be rolled back as a whole;
> - a plan for every bulk change (organize, rename, sync, AI requests) before anything moves.
>
> To avoid crowding root search, only 17 commands are on by default; the rest are grouped into toolkits. Everything runs locally; ffmpeg and Ghostscript are optional. Happy to move any part that you feel belongs in an existing extension.
