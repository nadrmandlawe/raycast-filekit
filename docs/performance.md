# Performance

## Targets

| Target                     | Result                                                                                            | How it's checked                                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Command startup ≤ 500 ms   | Slowest command loads in about 115–135 ms                                                         | `npm run build && npm run measure:startup` loads every built command with a stub Raycast API and fails above 500 ms                                 |
| Core logic coverage ≥ 90%  | 91.8% of lines in the filesystem, operation, rename, archive, organize, scan and workflow engines | `npm run test:coverage` (also in CI) fails below 90% lines / 85% functions                                                                          |
| 0 silent overwrites        | Enforced                                                                                          | `tests/unit/safety-audit.test.ts` fails if a raw filesystem write appears outside the reviewed modules, or a `writeFile` without exclusive creation |
| 0 mandatory external tools | Enforced by design                                                                                | Everything core uses built-in macOS tools; ffmpeg and cwebp only add formats                                                                        |

Measured on an Apple Silicon Mac; module evaluation only, not Raycast's own window time.

## Design choices that keep FileKit fast

- Folder scans stream with `opendir`, never load a whole tree, and stop at 200,000 items.
- Hashing and Spotlight lookups run with bounded concurrency (4).
- Duplicate detection only hashes files that already share a size, and reads the first and last 64 KB before hashing whole files.
- Converter tool detection is cached for a day; Diagnostics → Run Again refreshes it.
- Large results are capped in lists (for example the 1,000 first search matches) instead of rendering everything.
