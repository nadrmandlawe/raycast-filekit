import { Action, ActionPanel, Icon, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { lstat } from "node:fs/promises";
import { basename, dirname } from "node:path";
import { useMemo } from "react";
import type { FileAction, SelectionInfo } from "./file-action-types";
import { DestinationPicker } from "./DestinationPicker";
import { RenameForm } from "./RenameForm";
import { extraFileActions } from "./extra-actions";
import {
  copyContents,
  copyPaths,
  cutItems,
  duplicateItems,
  openInEditor,
  openInGitClient,
  openInImageEditor,
  openInTerminal,
  pasteHere,
  transferItems,
} from "../lib/actions/flows";
import { tildePath } from "../lib/actions/paths";
import { IMAGE_EXTENSIONS } from "../lib/apps/catalog";
import { extensionOf } from "../lib/filesystem/names";
import { showFailure } from "../lib/feedback";
import { getPrefs } from "../lib/prefs";
import { raycastStorage } from "../lib/storage/kv";
import { createCutStore } from "../lib/actions/cut";
import { RunWorkflowView } from "./workflows/RunWorkflowView";
import { createWorkflowStore, describeStep } from "../lib/workflows/engine";

const onlyFiles = (i: SelectionInfo) => i.folders === 0;
const single = (i: SelectionInfo) => i.paths.length === 1;

const BASE_ACTIONS: FileAction[] = [
  { id: "copy-path", section: "Clipboard", title: "Copy Path", icon: Icon.Clipboard, run: (p) => copyPaths(p, "path") },
  {
    id: "copy-quoted",
    section: "Clipboard",
    title: "Copy Path for Shell",
    icon: Icon.Terminal,
    keywords: ["quoted", "escape"],
    run: (p) => copyPaths(p, "quoted"),
  },
  {
    id: "copy-relative",
    section: "Clipboard",
    title: "Copy Relative Path",
    icon: Icon.Clipboard,
    keywords: ["git", "project"],
    run: (p) => copyPaths(p, "relative"),
  },
  {
    id: "copy-tilde",
    section: "Clipboard",
    title: "Copy Path with ~",
    icon: Icon.House,
    run: (p) => copyPaths(p, "tilde"),
  },
  { id: "copy-name", section: "Clipboard", title: "Copy Filename", icon: Icon.Text, run: (p) => copyPaths(p, "name") },
  {
    id: "copy-stem",
    section: "Clipboard",
    title: "Copy Filename without Extension",
    icon: Icon.Text,
    run: (p) => copyPaths(p, "stem"),
  },
  {
    id: "copy-parent",
    section: "Clipboard",
    title: "Copy Parent Folder Path",
    icon: Icon.Folder,
    run: (p) => copyPaths(p, "parent"),
  },
  {
    id: "copy-contents",
    section: "Clipboard",
    title: "Copy File Contents",
    icon: Icon.CopyClipboard,
    applies: onlyFiles,
    run: (p) => copyContents(p),
  },
  {
    id: "cut",
    section: "Clipboard",
    title: "Cut",
    icon: Icon.ArrowRightCircle,
    keywords: ["move later"],
    run: (p) => cutItems(p),
  },

  {
    id: "rename",
    section: "File Management",
    title: "Rename…",
    icon: Icon.Pencil,
    applies: single,
    view: (p, prefs) => <RenameForm path={p[0]} prefs={prefs} />,
  },
  {
    id: "duplicate",
    section: "File Management",
    title: "Duplicate",
    icon: Icon.Duplicate,
    run: (p, prefs) => duplicateItems(p, prefs),
  },
  {
    id: "copy-to",
    section: "File Management",
    title: "Copy To…",
    icon: Icon.CopyClipboard,
    view: (p, prefs) => (
      <DestinationPicker
        verb="Copy"
        sources={p}
        onPick={(dir) => transferItems(p, dir, "copy", prefs).catch(showFailure)}
      />
    ),
  },
  {
    id: "move-to",
    section: "File Management",
    title: "Move To…",
    icon: Icon.ArrowRight,
    view: (p, prefs) => (
      <DestinationPicker
        verb="Move"
        sources={p}
        onPick={(dir) => transferItems(p, dir, "move", prefs).catch(showFailure)}
      />
    ),
  },

  {
    id: "terminal",
    section: "Developer Tools",
    title: "Open in Terminal",
    icon: Icon.Terminal,
    run: (p, prefs) => openInTerminal(p, prefs),
  },
  {
    id: "editor",
    section: "Developer Tools",
    title: "Open in Editor",
    icon: Icon.Code,
    run: (p, prefs) => openInEditor(p, prefs),
  },
  {
    id: "image-editor",
    section: "Developer Tools",
    title: "Open in Image Editor",
    icon: Icon.Image,
    applies: (i) => i.folders === 0 && i.paths.every((p) => IMAGE_EXTENSIONS.has(extensionOf(p))),
    run: (p, prefs) => openInImageEditor(p, prefs),
  },
  {
    id: "git-client",
    section: "Developer Tools",
    title: "Open in Git Client",
    icon: Icon.Tree,
    keywords: ["tower", "fork", "repository"],
    run: (p, prefs) => openInGitClient(p, prefs),
  },
  {
    id: "open-with",
    section: "Developer Tools",
    title: "Open With…",
    icon: Icon.AppWindowGrid3x3,
    applies: single,
    element: (p) => <Action.OpenWith path={p[0]} />,
  },
];

/** File Actions reuse the command icons, so the same action looks the same everywhere. */
const ASSET_ICON: Record<string, string> = {
  "copy-path": "copy-path.png",
  "copy-quoted": "copy-path.png",
  "copy-relative": "copy-relative-path.png",
  "copy-tilde": "copy-relative-path.png",
  "copy-name": "copy-filename.png",
  "copy-stem": "copy-filename.png",
  "copy-parent": "copy-path.png",
  "copy-contents": "copy-file-contents.png",
  cut: "cut-files.png",
  rename: "batch-rename.png",
  "batch-rename": "batch-rename.png",
  duplicate: "duplicate-files.png",
  "copy-to": "copy-to.png",
  "move-to": "move-to.png",
  compress: "compress-files.png",
  extract: "extract-archive.png",
  convert: "convert-files.png",
  "strip-metadata": "remove-image-metadata.png",
  optimize: "optimize-images.png",
  terminal: "open-in-terminal.png",
  editor: "open-in-editor.png",
  "image-editor": "resize-images.png",
  "git-client": "open-in-git-client.png",
  info: "file-info.png",
  checksum: "checksum.png",
  "save-template": "manage-templates.png",
  "save-scaffold": "create-project.png",
  "smart-organize": "smart-organize.png",
  "analyze-folder": "analyze-folder.png",
  "find-duplicates": "find-duplicates.png",
  "clean-up": "clean-up-storage.png",
  review: "clean-up-storage.png",
  "format-data": "format-data.png",
  compare: "compare-files.png",
  "search-in-files": "search-in-files.png",
  "transform-text": "transform-text.png",
  "directory-tree": "directory-tree.png",
  "project-inspector": "project-inspector.png",
  "checksum-manifest": "checksum-manifest.png",
  "quick-look": "quick-look.png",
  tags: "manage-tags.png",
  dates: "change-dates.png",
};

const SECTIONS: FileAction["section"][] = ["Clipboard", "File Management", "Convert & Compress", "Developer Tools"];

async function inspect(paths: string[]): Promise<SelectionInfo> {
  let folders = 0;
  for (const path of paths) {
    if ((await lstat(path).catch(() => undefined))?.isDirectory()) {
      folders += 1;
    }
  }
  return { paths, files: paths.length - folders, folders };
}

export function FileActionsList({ paths, usedFolder = false }: { paths: string[]; usedFolder?: boolean }) {
  const prefs = useMemo(getPrefs, []);
  const info = usePromise(inspect, [paths]);
  const cut = usePromise(() => createCutStore(raycastStorage).read());
  const workflows = usePromise(() => createWorkflowStore(raycastStorage).read());
  const all = [...BASE_ACTIONS, ...extraFileActions()];
  const sel = info.data;
  const visible = sel ? all.filter((a) => !a.applies || a.applies(sel)) : [];
  const names = paths.map((p) => basename(p));
  const summary = paths.length === 1 ? names[0] : `${paths.length} items`;
  // With nothing selected, the actions apply to the Finder window's folder, and pasting goes into it.
  const pasteDir = usedFolder ? paths[0] : dirname(paths[0]);
  const subtitle =
    paths.length === 1 ? tildePath(dirname(paths[0])) : names.slice(0, 3).join(", ") + (names.length > 3 ? "…" : "");

  return (
    <List
      isLoading={info.isLoading}
      navigationTitle={summary}
      searchBarPlaceholder={
        usedFolder ? `Nothing selected — actions for the folder ${summary}` : `Actions for ${summary}`
      }
    >
      {cut.data && (
        <List.Section title="FileKit Clipboard">
          <List.Item
            title={`Paste ${cut.data.items.length === 1 ? basename(cut.data.items[0].path) : `${cut.data.items.length} Cut Items`} Here`}
            subtitle={`into ${basename(pasteDir)}`}
            icon="paste-here.png"
            actions={
              <ActionPanel>
                <Action
                  title="Paste Here"
                  icon={Icon.Clipboard}
                  onAction={() => pasteHere(pasteDir, prefs).catch(showFailure)}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}
      {SECTIONS.map((section) => (
        <List.Section key={section} title={section} subtitle={section === "Clipboard" ? subtitle : undefined}>
          {visible
            .filter((a) => a.section === section)
            .map((a) => (
              <List.Item
                key={a.id}
                title={a.title}
                icon={ASSET_ICON[a.id] ?? a.icon}
                keywords={a.keywords}
                actions={
                  <ActionPanel>
                    {a.element ? (
                      a.element(paths)
                    ) : a.view ? (
                      <Action.Push title={a.title} icon={a.icon} target={a.view(paths, prefs)} />
                    ) : (
                      <Action title={a.title} icon={a.icon} onAction={() => a.run?.(paths, prefs).catch(showFailure)} />
                    )}
                    <Action.ShowInFinder path={paths[0]} shortcut={{ modifiers: ["cmd", "shift"], key: "f" }} />
                  </ActionPanel>
                }
              />
            ))}
        </List.Section>
      ))}
      {(workflows.data?.length ?? 0) > 0 && (
        <List.Section title="Workflows">
          {workflows.data?.map((w) => (
            <List.Item
              key={w.id}
              title={w.name}
              subtitle={w.steps.map(describeStep).join(" → ")}
              icon="run-workflow.png"
              keywords={["workflow"]}
              actions={
                <ActionPanel>
                  <Action.Push
                    title={`Run ${w.name}`}
                    icon={Icon.Play}
                    target={<RunWorkflowView paths={paths} workflow={w} prefs={prefs} />}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}
