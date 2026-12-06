# FileKit for Raycast

File work you can preview, chain and undo, on your Mac. The extension itself, with its user guide, is in [`extension/`](extension/README.md); that folder is what's published to the Raycast Store.

This repository also holds what the Store doesn't need:

| Folder       | What's in it                                                                       |
| ------------ | ---------------------------------------------------------------------------------- |
| `extension/` | The Raycast extension: source, icons, screenshots, README and changelog            |
| `tests/`     | Vitest tests that run against real temporary folders and macOS tools               |
| `scripts/`   | Icon renderer, command reference generator, startup timer, screenshot demo builder |
| `docs/`      | Command reference, shortcuts, architecture, performance notes                      |

## Development

```sh
npm run setup             # install the workspace and the extension
npm run dev               # load the extension into Raycast
npm run format:check && npm run lint && npm run typecheck && npm run typecheck:tests && npm run test:coverage && npm run build
npm run measure:startup   # after a build
npm run icons             # redraw every icon into extension/assets
npm run docs              # regenerate docs/commands.md
```

Tests need a Mac. Optional tools (ffmpeg, Ghostscript) enable more tests when installed.

Publish with `npm run publish` (it runs inside `extension/`).

## License

MIT
