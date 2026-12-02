import { Action, ActionPanel, Icon, Keyboard, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { basename, dirname } from "node:path";
import { useRef, useState } from "react";
import { tildePath } from "../../lib/actions/paths";
import { parseSearch, spotlightSearch } from "../../lib/macos/spotlight";
import type { Preferences } from "../../lib/prefs";
import { FileActionsList } from "../FileActionsList";

/**
 * Spotlight search with tokens: tag:Red kind:image ext:pdf in:~/Documents days:7 contents:yes.
 * Results open, Quick Look and reveal, and ⌘K offers every File Action.
 */
export function SpotlightView({ initial = "", scope }: { initial?: string; prefs?: Preferences; scope?: string }) {
  const [text, setText] = useState(initial);
  const abortable = useRef<AbortController>(null);
  const query = parseSearch(text, scope);
  const { data, isLoading, error } = usePromise(
    (t: string) => spotlightSearch(parseSearch(t, scope), 200, abortable.current?.signal),
    [text],
    {
      execute: text.trim().length >= 2,
      abortable,
      onError: () => undefined,
    },
  );
  const results = text.trim().length >= 2 ? (data ?? []) : [];
  return (
    <List
      isLoading={isLoading}
      filtering={false}
      throttle
      searchText={text}
      onSearchTextChange={setText}
      navigationTitle="Search Files"
      searchBarPlaceholder="Name, or tag:Red kind:pdf ext:key in:~/Documents days:7 contents:yes"
    >
      <List.EmptyView
        icon={{ source: "search-files.png" }}
        title={
          error
            ? "Spotlight couldn't search"
            : text.trim().length < 2
              ? "Search by name, tag, kind or date"
              : isLoading
                ? "Searching…"
                : "No files found"
        }
        description={
          error?.message ?? `Searching ${tildePath(query.scope)}. Tokens: tag:, kind:, ext:, in:, days:, contents:yes`
        }
      />
      {results.map((p) => (
        <List.Item
          key={p}
          title={basename(p)}
          subtitle={tildePath(dirname(p))}
          icon={{ fileIcon: p }}
          quickLook={{ path: p }}
          actions={
            <ActionPanel>
              <Action.Open title="Open" target={p} />
              <Action.ShowInFinder path={p} />
              <Action.ToggleQuickLook shortcut={Keyboard.Shortcut.Common.ToggleQuickLook} />
              <Action.Push
                title="File Actions…"
                icon={{ source: "file-actions.png" }}
                shortcut={{ modifiers: ["cmd", "shift"], key: "a" }}
                target={<FileActionsList paths={[p]} />}
              />
              <Action.CopyToClipboard title="Copy Path" content={p} shortcut={Keyboard.Shortcut.Common.Copy} />
              <Action.Push
                title="File Actions on All Results"
                icon={Icon.List}
                target={<FileActionsList paths={results} />}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
