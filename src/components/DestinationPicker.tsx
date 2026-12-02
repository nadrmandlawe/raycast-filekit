import { Action, ActionPanel, Form, Icon, Keyboard, List, useNavigation } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { useMemo, useState } from "react";
import { tildePath } from "../lib/actions/paths";
import { addFavorite, createDestinationsStore, removeFavorite } from "../lib/destinations";
import { expandHome } from "../lib/finder/context";
import { getOpenFinderFolders } from "../lib/finder/selection";
import { raycastStorage } from "../lib/storage/kv";

interface Props {
  /** Verb for the main action, such as "Move" or "Copy". */
  verb: string;
  /** Items being moved or copied, for the subtitle. */
  sources: string[];
  onPick: (dir: string) => Promise<void>;
}

async function isDir(path: string): Promise<boolean> {
  return stat(path).then(
    (s) => s.isDirectory(),
    () => false,
  );
}

async function standardFolders(): Promise<string[]> {
  const home = homedir();
  const candidates = [
    join(home, "Desktop"),
    join(home, "Documents"),
    join(home, "Downloads"),
    join(home, "Library", "Mobile Documents", "com~apple~CloudDocs"),
    home,
  ];
  const present = await Promise.all(candidates.map(isDir));
  return candidates.filter((_, i) => present[i]);
}

function ChooseFolderForm({ verb, onPick }: { verb: string; onPick: (dir: string) => Promise<void> }) {
  const { pop } = useNavigation();
  return (
    <Form
      navigationTitle="Choose Folder"
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title={`${verb} Here`}
            onSubmit={async (values: { folder: string[] }) => {
              if (values.folder[0]) {
                pop();
                await onPick(values.folder[0]);
              }
            }}
          />
        </ActionPanel>
      }
    >
      <Form.FilePicker
        id="folder"
        title="Folder"
        allowMultipleSelection={false}
        canChooseDirectories
        canChooseFiles={false}
      />
    </Form>
  );
}

export function DestinationPicker({ verb, sources, onPick }: Props) {
  const store = useMemo(() => createDestinationsStore(raycastStorage), []);
  const saved = usePromise(() => store.read());
  const windows = usePromise(getOpenFinderFolders);
  const standard = usePromise(standardFolders);
  const [search, setSearch] = useState("");
  const typed = search.trim().startsWith("/") || search.trim().startsWith("~") ? expandHome(search.trim()) : undefined;
  const typedValid = usePromise(isDir, [typed ?? ""], { execute: typed !== undefined });

  const favorites = saved.data?.favorites ?? [];
  const favoritePaths = new Set(favorites.map((f) => f.path));
  const sourceParents = new Set(sources.map((s) => dirname(s)));
  const summary = sources.length === 1 ? basename(sources[0]) : `${sources.length} items`;

  const toggleFavorite = async (path: string) => {
    await saved.mutate(
      store.update((d) => (favoritePaths.has(path) ? removeFavorite(d, path) : addFavorite(d, { path }))),
    );
  };

  const item = (path: string, section: string, title?: string) => (
    <List.Item
      key={`${section}-${path}`}
      title={title ?? (basename(path) || "/")}
      subtitle={tildePath(dirname(path))}
      icon={favoritePaths.has(path) ? Icon.Star : Icon.Folder}
      keywords={[path]}
      accessories={sourceParents.has(path) ? [{ tag: "Current folder" }] : []}
      actions={
        <ActionPanel>
          <Action title={`${verb} to ${basename(path) || "/"}`} icon={Icon.ArrowRight} onAction={() => onPick(path)} />
          <Action.Push
            title="Choose Another Folder…"
            icon={Icon.Finder}
            shortcut={Keyboard.Shortcut.Common.Open}
            target={<ChooseFolderForm verb={verb} onPick={onPick} />}
          />
          <Action
            title={favoritePaths.has(path) ? "Remove from Favorite Folders" : "Add to Favorite Folders"}
            icon={favoritePaths.has(path) ? Icon.StarDisabled : Icon.Star}
            shortcut={{ modifiers: ["cmd"], key: "f" }}
            onAction={() => toggleFavorite(path)}
          />
          <Action.ShowInFinder path={path} shortcut={{ modifiers: ["cmd", "shift"], key: "f" }} />
        </ActionPanel>
      }
    />
  );

  const recents = (saved.data?.recents ?? []).filter((r) => !favoritePaths.has(r));
  return (
    <List
      isLoading={saved.isLoading || windows.isLoading || standard.isLoading}
      navigationTitle={`${verb} ${summary}`}
      searchBarPlaceholder="Search folders, or type a path like ~/Projects"
      onSearchTextChange={setSearch}
      filtering
    >
      {typed && typedValid.data && <List.Section title="Path">{item(typed, "typed", tildePath(typed))}</List.Section>}
      <List.Section title="Favorites">{favorites.map((f) => item(f.path, "fav", f.name))}</List.Section>
      <List.Section title="Open in Finder">{(windows.data ?? []).map((p) => item(p, "win"))}</List.Section>
      <List.Section title="Recent">{recents.map((p) => item(p, "recent"))}</List.Section>
      <List.Section title="Places">{(standard.data ?? []).map((p) => item(p, "std"))}</List.Section>
      <List.Section title="Other">
        <List.Item
          title="Choose Folder…"
          icon={Icon.Finder}
          actions={
            <ActionPanel>
              <Action.Push
                title="Choose Folder…"
                icon={Icon.Finder}
                target={<ChooseFolderForm verb={verb} onPick={onPick} />}
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
