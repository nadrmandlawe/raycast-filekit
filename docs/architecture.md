# Architecture

File Kit keeps Raycast APIs at the edges. Everything under `src/lib/` except the files listed as adapters is plain Node and is tested directly with Vitest against real temporary folders.

```
src/<command>.ts(x)      Raycast entry points (one per command in package.json)
src/components/          Shared Raycast UI (CreateForm, icons)
src/hooks/               useTargetFolder, useTypeUsage
src/lib/
  filesystem/            Exclusive create/copy with conflict policies; fingerprints
  validation/            Filename rules (APFS/HFS+, 255 bytes, NFC)
  finder/                context.ts (pure resolution + typed errors), target.ts (adapter)
  clipboard/             detect.ts (pure), read.ts (adapter), save.ts
  templates/             Registry, rendering, quick-name planning, favorites/recents
  operations/            Journal (versioned, capped) and undo
  storage/               Versioned documents over any key-value store; kv.ts is the LocalStorage adapter
  shell/                 which (absolute paths, Homebrew aware) and execFile runner with timeout/abort
  create-flow.ts         Ties a create to conflict UI, journal, recents, after-create action and HUD
```

## Invariants

- **Never check-then-write.** Every create goes through `createExclusive`, which reserves the path with `open(..., "wx")`, `mkdir`, or `COPYFILE_EXCL` and retries `name N` on `EEXIST`.
- **Never delete permanently.** Replace and undo use the Trash.
- **Never interpolate into a shell.** Subprocesses use `execFile` with absolute paths and argument arrays. AppleScript gets values through `argv`.
- **Never journal contents.** `FileOperation` items hold a path and a `Fingerprint` (size, mtime, inode, device, SHA-256 for files ≤ 1 MB).
- **Persisted data is versioned.** `createVersionedStore` validates on read, migrates older versions, rejects prototype-polluting keys, and serialises writes.

## Extending

- A new operation type adds a value to `OperationType` and its undo rule in `operations/undo.ts`.
- A new command that writes files should call `performCreate` (or a sibling flow) so conflicts, journal and feedback behave the same everywhere.
