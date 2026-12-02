import { Action, ActionPanel, Clipboard, Color, Icon, List, Keyboard } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { lstat } from "node:fs/promises";
import { basename } from "node:path";
import { ALGORITHM_LABELS, ALGORITHMS, compareChecksum, extractChecksum, hashAll } from "../lib/checksum";

function FileSection({ path, expected }: { path: string; expected?: string }) {
  const { data, isLoading, error } = usePromise(
    async (p: string) => {
      if ((await lstat(p)).isDirectory()) {
        throw new Error("Folders have no checksum");
      }
      return hashAll(p);
    },
    [path],
  );
  const match = data ? compareChecksum(expected, data) : { kind: "none" as const };
  const subtitle =
    match.kind === "match"
      ? `✓ Matches the clipboard (${ALGORITHM_LABELS[match.algorithm]})`
      : match.kind === "mismatch"
        ? `✗ Doesn't match the clipboard (${ALGORITHM_LABELS[match.algorithm]})`
        : undefined;

  if (error) {
    return (
      <List.Section title={basename(path)}>
        <List.Item title={error.message} icon={Icon.Info} />
      </List.Section>
    );
  }
  return (
    <List.Section title={basename(path)} subtitle={isLoading ? "Hashing…" : subtitle}>
      {ALGORITHMS.map((a) => {
        const value = data?.[a];
        const isCompared = match.kind !== "none" && match.algorithm === a;
        return (
          <List.Item
            key={`${path}-${a}`}
            title={ALGORITHM_LABELS[a]}
            subtitle={value ? `${value.slice(0, 48)}${value.length > 48 ? "…" : ""}` : "…"}
            icon={
              isCompared
                ? match.kind === "match"
                  ? { source: Icon.CheckCircle, tintColor: Color.Green }
                  : { source: Icon.XMarkCircle, tintColor: Color.Red }
                : Icon.Fingerprint
            }
            actions={
              value && (
                <ActionPanel>
                  <Action.CopyToClipboard title={`Copy ${ALGORITHM_LABELS[a]}`} content={value} />
                  <Action.CopyToClipboard
                    title="Copy in Shasum Format"
                    content={`${value}  ${basename(path)}`}
                    shortcut={Keyboard.Shortcut.Common.Copy}
                  />
                </ActionPanel>
              )
            }
          />
        );
      })}
    </List.Section>
  );
}

export function ChecksumList({ paths }: { paths: string[] }) {
  const clip = usePromise(async () => extractChecksum((await Clipboard.readText()) ?? ""));
  return (
    <List
      navigationTitle="Checksums"
      isLoading={clip.isLoading}
      searchBarPlaceholder="Copy a checksum first to compare it"
    >
      {paths.map((p) => (
        <FileSection key={p} path={p} expected={clip.data} />
      ))}
    </List>
  );
}
