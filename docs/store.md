# Raycast Store Release Checklist

## Before submitting

- [ ] `npm run format:check && npm run lint && npm run typecheck && npm run typecheck:tests && npm run test:coverage && npm run build`
- [ ] `npm run measure:startup` passes
- [ ] Manual pass in Raycast with `npm run dev` (see the checklist in each CHANGELOG release)
- [ ] `CHANGELOG.md` top entry uses `{PR_MERGE_DATE}`
- [ ] Screenshots in `metadata/` (below)
- [ ] `author` in `package.json` is your Raycast username
- [ ] `npm run publish` (opens a pull request against raycast/extensions)

## Screenshots (metadata/)

Raycast wants 2000 × 1250 PNGs taken with Raycast's own Window Capture (⌘⇧⌥M in the Raycast window), at most 6. Suggested shots, in dark appearance:

1. **New File** with Favorites and categories showing, Finder folder in the subtitle
2. **File Actions** for a selected folder (Organize, Analyze, Developer Tools sections)
3. **Smart Organize** preview of a messy Downloads folder grouped by destination
4. **Convert Files** for a selection of images (Image and Image Tools sections)
5. **Run Workflow** result for "Optimize Screenshots" with the step report
6. **Search in Files** with matches grouped by file

## Which commands to keep visible

16 commands are on by default (`disabledByDefault` in package.json): FileKit (Home), New File, Quick New File, New File from Clipboard, New Folder, File Actions, Copy Path, Copy to…, Move to…, Batch Rename, Convert Files, PDF Toolkit (since v2.1), Smart Organize, Search Files, Undo Last FileKit Operation and FileKit History. The other 43 are off by default but stay reachable from File Actions and FileKit Home; people can turn any of them on in Raycast Settings → Extensions → FileKit to give it a hotkey. A test in `tests/unit/home.test.ts` pins this list. Check during the Raycast pass: launching a command that is off from Home either opens it or shows the "turned off" toast with Open FileKit Settings.
