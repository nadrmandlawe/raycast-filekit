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

Raycast wants 2000 × 1250 PNGs taken with Raycast's own Window Capture (⌘⇧⌥M in the Raycast window), at most 6. Suggested shots, in dark appearance:

1. **FileKit Home** with suggestions for a selected folder, pins and recent activity
2. **PDF Toolkit** for three selected PDFs (Page Operations and Processing sections)
3. **Compare & Sync** comparison counters for a project and its backup
4. **Smart Organize** preview of a messy Downloads folder grouped by destination
5. **Ask FileKit** plan for "move PDFs older than 30 days to Archive, optimize images larger than 5 MB"
6. **Security & Privacy** privacy report for a photo with location and camera details

## Which commands to keep visible

18 commands are on by default (`disabledByDefault` in package.json): FileKit (Home), New File, Quick New File, New Folder, Undo Last FileKit Operation, File Actions, Organize Toolkit, Finder Toolkit, Developer Toolkit, Workflows & Automation, Copy Path, Batch Rename, Convert Files, PDF Toolkit, Media Toolkit, Security & Privacy, Search Files, and Run FileKit Automations (a background command that must stay enabled for automations). The other 51 are off by default and grouped into toolkits (Organize, Finder, Developer, Workflows & Automation, plus the PDF, Media and Security toolkits), which open them in place, so they work without being turned on. People can still turn any of them on in Raycast Settings → Extensions → FileKit to give it a hotkey. Tests in `tests/unit/home.test.ts` and `tests/unit/toolkits.test.ts` pin this list and check every hidden command belongs somewhere.
