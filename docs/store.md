# Raycast Store Release Checklist

## Before submitting

- [ ] `npm run format:check && npm run lint && npm run typecheck && npm run typecheck:tests && npm run test:coverage && npm run build`
- [ ] `npm run measure:startup` passes (≤ 300 ms)
- [ ] Optional: `npm run stress` (100,000 files)
- [ ] Manual pass in Raycast with `npm run dev` (see the checklist in each CHANGELOG release)
- [ ] `CHANGELOG.md` top entry uses `{PR_MERGE_DATE}`
- [ ] Screenshots in `extension/metadata/` (below)
- [ ] `author` in `package.json` is your Raycast username
- [ ] `npm run publish` (runs in `extension/` and opens or updates the pull request against raycast/extensions)

## Screenshots (metadata/)

Raycast's rules: at most 6, 2000 × 1250 PNG, taken with Raycast's **Capture Window** command (hotkey ⌃⌥⌘9; tick **Save to Metadata**) while running `npm run dev`. Use one wallpaper with good contrast for all of them, one theme for all of them, no other apps in the shot, and no personal data (use a demo folder, not your real Downloads or Documents).

Lead with what no other extension does (previewed, chained, undoable file work), then the toolkits:

1. **Workflow run preview**: Workflows & Automation → Run Workflow → "Prepare Images for Web" on about 8 demo photos, on the screen that shows each step before it runs.
2. **FileKit Home**: 8 demo photos selected in Finder, showing "Suggested for 8 items" (Convert, Media Toolkit, Images to PDF, Recognize Text and the image tools), with Recent and Recent Activity below.
3. **FileKit History**: after renaming, converting, moving and zipping a few demo files, the list of operations with Undo on each (needs no Raycast Pro)
4. **Workflow Templates**: Manage Workflows → Add from Templates (⌘⇧T), with Optimize Screenshots selected to show its steps, and Batch Rename, Rename Photos by Date Taken and Back Up Folders in the list.
5. **Sync dry run**: add the Back Up Folders template and set its destination to `~/FileKit Demo/Backups`, select `Website` in the demo folder, then Run Workflow → Back Up Folders → Dry Run. The detail lists each file to copy or replace.
6. **PDF Toolkit**: three demo PDFs selected, showing the documents with page counts and the tool icons.

## Which commands to keep visible

14 commands are on by default (`disabledByDefault` in package.json): FileKit (Home), New Folder, Undo Last FileKit Operation, File Actions, Organize Toolkit, Finder Toolkit, Developer Toolkit, Workflows & Automation, Copy Path, Convert Files, PDF Toolkit, Media Toolkit, Security & Privacy, and Search Files. The other 46 are off by default and grouped into toolkits (Organize, Finder, Developer, Workflows & Automation, plus the PDF, Media and Security toolkits), which open them in place. Run FileKit Automations, the background runner, is off too: saving the first automation tells people to turn it on, so nothing runs in the background before it is needed, so they work without being turned on. New File, Quick New File, New File from Clipboard (and as…), Manage File Templates and Compare & Sync are not commands: they are only in FileKit Home (`components/home/home-tools.tsx`), because Easy New File and Sync Folders already offer them as commands. People can still turn any of them on in Raycast Settings → Extensions → FileKit to give it a hotkey. Tests in `tests/unit/home.test.ts` and `tests/unit/toolkits.test.ts` pin this list and check every hidden command belongs somewhere.

The overlap review and the pull request text are kept outside the repository, in `../filekit-store-notes.md`.
