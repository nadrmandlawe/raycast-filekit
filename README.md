# File Kit

![File Kit icon](assets/icon.png)

**Your everyday file operations, one keystroke away.**

File Kit is a keyboard-first file toolkit for Raycast. Create files from templates or from the clipboard in the folder you're looking at in Finder, without digging through menus. Everything runs locally, and nothing is ever overwritten silently.

## Commands

| Command                      | What it does                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| New File                     | Pick a type. ↵ creates it right away, ⌘↵ opens options (name, starter content, folder). ⌘F favorite, ⌘⇧D default. |
| Quick New File               | Type `notes.md`, `Dockerfile` or `.env` in the argument and it's created instantly.                               |
| New File from Clipboard      | Saves the clipboard, detecting its type: copied file, screenshot, HTML, JSON, link, Markdown, or text.            |
| New File from Clipboard as…  | The same, but you choose the type, with a preview.                                                                |
| New Folder                   | Creates `untitled folder` (or the name you type).                                                                 |
| Undo Last File Kit Operation | Moves the last created item to the Trash, only if it hasn't changed since.                                        |
| File Kit Diagnostics         | Checks Finder permission, folders, storage, and optional tools. Copy a report for bug reports.                    |

Give the no-view commands a hotkey in Raycast for one-keystroke creation.

## Where files go

1. The front Finder window's folder.
2. If no Finder window is open (or it shows Recents, AirDrop or a search), the **Default Folder** preference, which is the Desktop unless you set one. The UI marks this as "(default folder)".

If Raycast isn't allowed to control Finder, or the folder is gone, read-only or on a disconnected disk, File Kit says so and creates nothing. It doesn't silently write somewhere else.

The first run asks for permission to control Finder. If you declined, open **System Settings → Privacy & Security → Automation → Raycast** and enable Finder.

## Safety

- **No silent overwrites.** Files are created with exclusive creation. On a name clash, the **When a Name Exists** preference decides: Keep Both (`untitled 2.txt`, the default), Skip, Ask, or Replace. Replace moves the old file to the Trash and asks first.
- **Undo is careful.** It only trashes a file whose inode, size, modification time and content hash still match, or a folder that is still empty. It never deletes permanently.
- **History holds no contents.** It stores paths and metadata only. Clipboard text is never recorded.
- **Nothing runs by accident.** Scripts and app-like files are revealed in Finder instead of opened with their default app, and clipboard-created files are never made executable.

## Templates

General (txt, md, rtf, csv, empty) · Programming (js, ts, jsx, tsx, py, java, c, cpp, go, rs, swift) · Web (html, css, scss, svg) · Config (json, yaml, toml, ini, xml, .env) · DevOps (Dockerfile, compose.yaml, main.tf, sh, Makefile) · Git (.gitignore, .gitattributes, .gitkeep) · Docs (README.md, CHANGELOG.md, LICENSE) · Database (sql).

Starter content can use `{{name}}`, `{{folder}}`, `{{date}}` and `{{year}}`. Add more empty types with the **Extra File Types** preference.

## Development

```sh
npm install
npm run dev          # load into Raycast
npm run format:check && npm run lint && npm run typecheck && npm test && npm run build
```

See [docs/architecture.md](docs/architecture.md) and [docs/roadmap.md](docs/roadmap.md).
