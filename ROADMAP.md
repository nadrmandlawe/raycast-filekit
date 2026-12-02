# FileKit Roadmap

**Vision:** a comprehensive, keyboard-first file toolkit for macOS and Raycast — everyday file operations, developer utilities, smart organization, automation and native macOS integration in one extension.

**Tagline:** Everything files. One keystroke away.

This roadmap is the product-level source of truth. Each release also gets its own implementation plan before work starts, and its status here is updated when it ships.

## Status

| Version | Release                  | Status                               |
| ------- | ------------------------ | ------------------------------------ |
| v1.0.0  | File Creation            | Completed                            |
| v1.1.0  | File Actions             | Completed                            |
| v1.2.0  | Advanced File Management | Completed                            |
| v1.3.0  | File Conversion          | Completed                            |
| v1.4.0  | Power User Toolkit       | Completed                            |
| v1.4.1  | Fixes and default apps   | Completed                            |
| v1.4.2  | FileKit name and icons   | Completed                            |
| v1.5.0  | Smart File Organization  | Completed                            |
| v1.6.0  | Developer Toolkit        | Completed                            |
| v1.7.0  | Advanced Automation      | Completed                            |
| v1.8.0  | Native macOS Integration | Completed                            |
| v1.9.0  | Product Maturity         | Completed                            |
| v2.0.0  | FileKit Next Generation  | Completed (store submission pending) |

### Delivered ahead of schedule

| Item                                         | Planned for | Shipped in |
| -------------------------------------------- | ----------- | ---------- |
| Open With application picker                 | v1.8.0      | v1.4.1     |
| Default apps (terminal, editors, git client) | —           | v1.4.1     |
| Improved icons and visual consistency        | v1.9.0      | v1.4.2     |
| Workflow duplication                         | v1.7.0      | v1.4.0     |
| Import/export of workflow definitions        | v1.7.0      | v1.4.0     |
| Diagnostics report (copy)                    | v1.9.0      | v1.0.0     |

## Completed releases

- **v1.0.0 File Creation** — New File, Quick New File, New File from Clipboard (and As…), New Folder, built-in templates, favorite and recent types, Finder context detection, preferences, filesystem safety, operation history and undo, Diagnostics.
- **v1.1.0 File Actions** — copy path, filename, parent and relative path, copy contents, cut and paste, copy and move to destinations, duplicate, open in terminal and editor, favorite and recent destinations, the unified File Actions command, conflict resolution and undo.
- **v1.2.0 Advanced File Management** — batch rename (find and replace, numbering, case, extensions) with preview, compress and safe extract, file info, checksums, operation history, batch undo.
- **v1.3.0 File Conversion** — image, document, Markdown/HTML, JSON/YAML/CSV, audio and video conversion; resize, optimize and metadata removal; batch conversion; optional tool detection; progress and cancellation.
- **v1.4.0 Power User Toolkit** — custom file templates, template variables, project scaffolding, reusable workflows, import and export of settings.

## v1.5.0 — Smart File Organization

Help people understand, organize and clean up their files through safe, rule-based operations.

| Feature                             | Priority |
| ----------------------------------- | -------- |
| Smart Organize with dry-run preview | P0       |
| Exact duplicate detection           | P0       |
| Recursive folder analysis           | P0       |
| Custom organization rules           | P0       |
| Rule management and presets         | P0       |
| Advanced file filtering             | P0       |
| Find large files                    | P1       |
| Find old files                      | P1       |
| Find empty folders                  | P1       |
| Quick Organize                      | P1       |
| Extension distribution              | P1       |
| Folder analysis export              | P2       |

Requirements: streaming scanning, bounded concurrency, progress, cancellation, symlink protection, hard-link awareness, conflict handling and undo. Removal always follows a preview: to the Trash, or to an undoable Review folder.

Out of scope: background monitoring, AI classification, automatic deletion.

## v1.6.0 — Developer Toolkit

| Feature                              | Priority |
| ------------------------------------ | -------- |
| JSON format, minify and validate     | P0       |
| YAML format and validate             | P0       |
| Compare two files with diff preview  | P0       |
| Generate directory tree              | P0       |
| Search content across selected files | P0       |
| Base64 encode/decode                 | P0       |
| File encoding detection              | P1       |
| Convert text encoding                | P1       |
| XML format and validate              | P1       |
| Normalize CRLF/LF line endings       | P1       |
| Remove BOM and trailing whitespace   | P1       |
| Count lines, words and characters    | P1       |
| Project structure inspector          | P1       |
| Inspect environment files            | P1       |
| Generate checksum manifests          | P1       |
| Split and merge text files           | P2       |
| Generate project snapshots           | P2       |
| Detect file types by content         | P2       |

Requirements: respect `.gitignore`, exclude generated folders, stay local, redact environment values by default, limit large files. Out of scope: IDE features, AI code generation, language servers.

## v1.7.0 — Advanced Automation

| Feature                                 | Priority |
| --------------------------------------- | -------- |
| Advanced workflow builder               | P0       |
| Multi-step execution engine             | P0       |
| Conditional actions                     | P0       |
| Workflow variables                      | P0       |
| Dry-run workflow execution              | P0       |
| Workflow validation                     | P0       |
| Execution history                       | P0       |
| Failure recovery and rollback           | P0       |
| Workflow templates                      | P1       |
| User-defined workflow inputs            | P1       |
| Launch workflows via Raycast deep links | P1       |
| Retry and skip policies                 | P1       |
| Workflow execution reports              | P2       |
| Parallel independent actions            | P2       |

Built-in presets: Optimize Screenshots, Clean Downloads, Prepare Documents, Developer Backup, Prepare Images for Web, Export Project Structure, Process Data Files.

Requirements: declarative definitions, schema validation, deterministic execution, per-step logs, cancellation, explicit approval for destructive steps. Out of scope: arbitrary shell scripts, unattended background services.

## v1.8.0 — Native macOS Integration

| Feature                                    | Priority | Feasibility                                |
| ------------------------------------------ | -------- | ------------------------------------------ |
| Add and remove Finder tags                 | P0       | Likely (spike)                             |
| Batch tag management                       | P0       | Likely (spike)                             |
| Search by Finder tags                      | P0       | Known (Spotlight)                          |
| Spotlight metadata search                  | P0       | Known                                      |
| Quick Look integration                     | P0       | Known (Raycast API)                        |
| Enhanced Finder navigation                 | P0       | Known                                      |
| Extended attribute inspection              | P1       | Known                                      |
| File permission viewer                     | P1       | Known                                      |
| Create symbolic links and aliases          | P1       | Known                                      |
| Copy file metadata                         | P1       | Known                                      |
| Finder window destination management       | P1       | Known                                      |
| Mounted drive browser                      | P1       | Known                                      |
| AirDrop integration                        | P2       | Uncertain — ship only if it works reliably |
| Native sharing integration                 | P2       | Uncertain                                  |
| File creation/modification date management | P2       | Likely (spike)                             |
| Finder comments management                 | P2       | Known                                      |

## v1.9.0 — Product Maturity

Command startup, storage and memory optimization, large-filesystem performance, a full safety audit, a complete regression suite, consistent error handling, unified shortcuts, first-run onboarding, command visibility guidance, settings migration audit, dependency audit, enhanced diagnostics with export, accessibility review, complete documentation, store screenshots, localization readiness.

Targets, now measured (see docs/performance.md): command startup ≤ 500 ms (about 0.1 s), core logic coverage ≥ 90% (91.8%), 0 silent overwrites (enforced by a test), 0 mandatory external tools.

## v2.0.0 — FileKit Next Generation

Unified FileKit Home command, central action registry, context-aware action discovery, global favorites and recent actions, unified presets and workflows, centralized settings, backward compatibility, unified history, full backup and restore, public release documentation, Raycast Store submission, public GitHub release, shareable workflow and template collections, extensible action providers, localization.

Standalone commands stay: Home complements them, so every action can still have its own hotkey.

## Beyond v2.0.0 (proposed, not committed)

| Version | Theme                  | Potential capabilities                                                 |
| ------- | ---------------------- | ---------------------------------------------------------------------- |
| v2.1.0  | Document Intelligence  | OCR, PDF merge/split, page and text extraction                         |
| v2.2.0  | Media Toolkit          | EXIF management, thumbnails, contact sheets, audio metadata            |
| v2.3.0  | Advanced Search        | Saved searches, content indexing, multi-folder and metadata queries    |
| v2.4.0  | Intelligent Automation | Optional AI classification, natural-language rules, smart naming       |
| v2.5.0  | File Synchronization   | Directory comparison, incremental backup, sync previews                |
| v2.6.0  | Automation Integration | Shortcuts integration, external triggers                               |
| v3.0.0  | FileKit Ecosystem      | Extensible providers, community templates and workflows, companion app |

Persistent background monitoring likely needs a companion macOS app; a Raycast extension alone can't reliably run background services.

## Principles

Local-first · Safety-first (no silent overwrites) · Keyboard-first · Preview-first for destructive or complex operations · Undo where safe · Modular, shared services · Minimal, optional dependencies · Privacy (no telemetry, no content logging) · Fast and cancellable · Native Raycast and macOS conventions · Backward compatible settings · Discoverability over command proliferation.

## Release lifecycle

Assess → plan (scope, acceptance criteria, non-goals) → branch `release/vX.Y.Z` → foundation with tests → features with tests → safety review → QA (automated gate plus manual Raycast/Finder pass) → docs (README, CHANGELOG, this file) → merge, tag → patch releases for regressions.

Release gate: `npm run format:check && npm run lint && npm run typecheck && npm run typecheck:tests && npm test && npm run build`.
