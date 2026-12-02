import {
  Action,
  ActionPanel,
  Alert,
  Clipboard,
  confirmAlert,
  Form,
  Icon,
  List,
  showHUD,
  showInFinder,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { conflictHandlers } from "./lib/create-flow";
import { showFailure } from "./lib/feedback";
import { createFile } from "./lib/filesystem/create";
import { getPrefs } from "./lib/prefs";
import {
  BUNDLE_LIMIT_BYTES,
  bundleSummary,
  combine,
  type ImportMode,
  parseBundle,
  serializeBundle,
} from "./lib/settings/bundle";
import { readAllSettings, writeAllSettings } from "./lib/settings/stores";

async function applyImport(text: string, mode: ImportMode) {
  const parsed = parseBundle(text);
  const ok = await confirmAlert({
    title: mode === "replace" ? "Replace your File Kit settings?" : "Import File Kit settings?",
    message: `${bundleSummary(parsed.parts)}${parsed.dropped > 0 ? `. ${parsed.dropped} invalid entries will be skipped` : ""}.${
      mode === "replace" ? " Your current templates, workflows and favorite folders will be replaced." : ""
    }`,
    primaryAction: {
      title: mode === "replace" ? "Replace" : "Import",
      style: mode === "replace" ? Alert.ActionStyle.Destructive : Alert.ActionStyle.Default,
    },
  });
  if (!ok) return false;
  await writeAllSettings(combine(await readAllSettings(), parsed.parts, mode));
  await showToast({ style: Toast.Style.Success, title: "Settings imported", message: bundleSummary(parsed.parts) });
  return true;
}

function ImportForm() {
  const { pop } = useNavigation();
  async function submit(values: { file: string[]; mode: ImportMode }) {
    const path = values.file[0];
    if (!path) return;
    try {
      if ((await stat(path)).size > BUNDLE_LIMIT_BYTES) {
        throw new Error("The file is larger than 10 MB");
      }
      if (await applyImport(await readFile(path, "utf8"), values.mode)) pop();
    } catch (error) {
      await showFailure(error, "Couldn't import");
    }
  }
  return (
    <Form
      navigationTitle="Import Settings"
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Import" icon={Icon.Download} onSubmit={submit} />
        </ActionPanel>
      }
    >
      <Form.FilePicker id="file" title="Settings File" allowMultipleSelection={false} canChooseDirectories={false} />
      <Form.Dropdown id="mode" title="Mode" defaultValue="merge">
        <Form.Dropdown.Item value="merge" title="Merge with my settings" />
        <Form.Dropdown.Item value="replace" title="Replace my settings" />
      </Form.Dropdown>
      <Form.Description text="Raycast preferences (folders, editor, conflict policy…) aren't part of the file. Set them in Raycast Settings → Extensions." />
    </Form>
  );
}

export default function Command() {
  const prefs = getPrefs();
  const current = usePromise(readAllSettings);
  const summary = current.data ? bundleSummary(current.data) : "…";

  async function exportToFile() {
    try {
      const text = serializeBundle(await readAllSettings());
      const date = new Date().toISOString().slice(0, 10);
      const result = await createFile(
        { dir: join(homedir(), "Downloads"), name: `File Kit Settings ${date}.json`, content: text },
        { ...conflictHandlers(prefs), policy: "keep-both" },
      );
      await showInFinder(result.path);
      await showHUD("Exported File Kit settings to Downloads");
    } catch (error) {
      await showFailure(error, "Couldn't export");
    }
  }

  async function exportToClipboard() {
    await Clipboard.copy(serializeBundle(await readAllSettings()));
    await showHUD("Copied File Kit settings");
  }

  async function importFromClipboard() {
    try {
      const text = (await Clipboard.readText()) ?? "";
      if (await applyImport(text, "merge")) current.revalidate();
    } catch (error) {
      await showFailure(error, "Couldn't import");
    }
  }

  return (
    <List isLoading={current.isLoading} navigationTitle="Import & Export Settings">
      <List.Section title="Export" subtitle={summary}>
        <List.Item
          title="Export to File"
          subtitle="Saved in Downloads"
          icon={Icon.Upload}
          actions={
            <ActionPanel>
              <Action title="Export to File" icon={Icon.Upload} onAction={exportToFile} />
            </ActionPanel>
          }
        />
        <List.Item
          title="Copy to Clipboard"
          icon={Icon.Clipboard}
          actions={
            <ActionPanel>
              <Action title="Copy to Clipboard" icon={Icon.Clipboard} onAction={exportToClipboard} />
            </ActionPanel>
          }
        />
      </List.Section>
      <List.Section title="Import">
        <List.Item
          title="Import from File…"
          icon={Icon.Download}
          actions={
            <ActionPanel>
              <Action.Push title="Import from File…" icon={Icon.Download} target={<ImportForm />} />
            </ActionPanel>
          }
        />
        <List.Item
          title="Import from Clipboard"
          subtitle="Merges with your settings"
          icon={Icon.Clipboard}
          actions={
            <ActionPanel>
              <Action title="Import from Clipboard" icon={Icon.Download} onAction={importFromClipboard} />
            </ActionPanel>
          }
        />
      </List.Section>
      <List.Section title="Included">
        <List.Item
          title="File templates, project templates, workflows, favorite folders, favorite file types"
          icon={Icon.Info}
        />
        <List.Item title="Not included: Raycast preferences and operation history" icon={Icon.Info} />
      </List.Section>
    </List>
  );
}
