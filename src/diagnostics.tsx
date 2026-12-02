import { Action, ActionPanel, Color, Icon, Keyboard, List, LocalStorage, open } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { release } from "node:os";
import { useMemo } from "react";
import { describeError } from "./lib/errors";
import { AUTOMATION_SETTINGS_URL, assertWritableFolder, isPermissionError } from "./lib/finder/context";
import { queryFrontFinderWindow } from "./lib/finder/target";
import { getPrefs, type Preferences } from "./lib/prefs";
import { which } from "./lib/shell/which";

type Level = "ok" | "warn" | "fail" | "info";

interface Check {
  id: string;
  title: string;
  level: Level;
  detail: string;
  hint?: string;
  group: "Core" | "Tools" | "Apps";
}

const LEVEL_ICON: Record<Level, List.Item.Props["icon"]> = {
  ok: { source: Icon.CheckCircle, tintColor: Color.Green },
  warn: { source: Icon.Warning, tintColor: Color.Yellow },
  fail: { source: Icon.XMarkCircle, tintColor: Color.Red },
  info: { source: Icon.Info, tintColor: Color.SecondaryText },
};

const OPTIONAL_TOOLS: { name: string; purpose: string }[] = [
  { name: "ditto", purpose: "Zip and extract (built in)" },
  { name: "tar", purpose: "Tar archives (built in)" },
  { name: "sips", purpose: "Image conversion and resizing (built in)" },
  { name: "textutil", purpose: "Word, RTF and HTML conversion (built in)" },
  { name: "avconvert", purpose: "Video conversion (built in)" },
  { name: "afconvert", purpose: "Audio conversion (built in)" },
  { name: "ffmpeg", purpose: "More audio and video formats, GIF, MP3 (optional)" },
  { name: "ffprobe", purpose: "Progress for ffmpeg conversions (optional)" },
  { name: "cwebp", purpose: "WebP output (optional)" },
  { name: "dwebp", purpose: "WebP input without sips (optional)" },
];

async function runChecks(prefs: Preferences): Promise<Check[]> {
  const checks: Check[] = [];

  try {
    const out = await queryFrontFinderWindow();
    checks.push({ id: "finder", title: "Finder automation", level: "ok", detail: "Granted", group: "Core" });
    checks.push({
      id: "window",
      title: "Front Finder window",
      level: "info",
      detail:
        out === ""
          ? "No window open (default folder will be used)"
          : out === "::special::"
            ? "Special view (default folder will be used)"
            : out,
      group: "Core",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const denied = isPermissionError(message);
    checks.push({
      id: "finder",
      title: "Finder automation",
      level: "fail",
      detail: denied ? "Denied" : "Unavailable",
      hint: denied ? "System Settings → Privacy & Security → Automation → Raycast → Finder" : message,
      group: "Core",
    });
  }

  try {
    await assertWritableFolder(prefs.defaultFolder);
    checks.push({
      id: "default-folder",
      title: "Default folder",
      level: "ok",
      detail: `${prefs.defaultFolder} is writable`,
      group: "Core",
    });
  } catch (error) {
    const { title, message } = describeError(error);
    checks.push({
      id: "default-folder",
      title: "Default folder",
      level: "fail",
      detail: title,
      hint: message ?? "Change it in preferences.",
      group: "Core",
    });
  }

  try {
    const key = "diagnostics-probe";
    const value = String(Date.now());
    await LocalStorage.setItem(key, value);
    const back = await LocalStorage.getItem(key);
    await LocalStorage.removeItem(key);
    checks.push({
      id: "storage",
      title: "Local storage",
      level: back === value ? "ok" : "fail",
      detail: back === value ? "Read and write work" : "Read back a different value",
      group: "Core",
    });
  } catch (error) {
    checks.push({
      id: "storage",
      title: "Local storage",
      level: "fail",
      detail: describeError(error).title,
      group: "Core",
    });
  }

  checks.push({
    id: "history",
    title: "Operation history",
    level: prefs.operationHistory ? "ok" : "warn",
    detail: prefs.operationHistory ? `On, keeps ${prefs.maxHistory} entries` : "Off: Undo won't work",
    group: "Core",
  });

  for (const tool of OPTIONAL_TOOLS) {
    const path = await which(tool.name, prefs.executablePaths);
    checks.push({
      id: `tool-${tool.name}`,
      title: tool.name,
      level: path ? "ok" : tool.purpose.includes("built in") ? "warn" : "info",
      detail: path ?? "Not installed",
      hint: tool.purpose,
      group: "Tools",
    });
  }

  checks.push({
    id: "editor",
    title: "Editor",
    level: "info",
    detail: prefs.defaultEditor ? prefs.defaultEditor.name : "System default",
    group: "Apps",
  });
  checks.push({
    id: "terminal",
    title: "Terminal",
    level: "info",
    detail: prefs.preferredTerminal ? prefs.preferredTerminal.name : "Terminal",
    group: "Apps",
  });

  return checks;
}

function report(checks: Check[]): string {
  const mark: Record<Level, string> = { ok: "✓", warn: "!", fail: "✗", info: "·" };
  const lines = checks.map((c) => `${mark[c.level]} ${c.title}: ${c.detail}${c.hint ? ` (${c.hint})` : ""}`);
  return [
    `File Kit diagnostics — ${new Date().toISOString()}`,
    `Darwin ${release()} ${process.arch}`,
    "",
    ...lines,
  ].join("\n");
}

export default function Command() {
  const prefs = useMemo(getPrefs, []);
  const { data, isLoading, revalidate } = usePromise(runChecks, [prefs]);
  const checks = data ?? [];
  const groups: Check["group"][] = ["Core", "Tools", "Apps"];

  const actions = (
    <ActionPanel>
      <Action.CopyToClipboard title="Copy Report" content={report(checks)} />
      <Action
        title="Run Again"
        icon={Icon.ArrowClockwise}
        shortcut={Keyboard.Shortcut.Common.Refresh}
        onAction={revalidate}
      />
      <Action title="Open Automation Settings" icon={Icon.Gear} onAction={() => open(AUTOMATION_SETTINGS_URL)} />
    </ActionPanel>
  );

  return (
    <List isLoading={isLoading} navigationTitle="File Kit Diagnostics">
      {groups.map((group) => (
        <List.Section
          key={group}
          title={group}
          subtitle={group === "Tools" ? "Optional tools only add formats" : undefined}
        >
          {checks
            .filter((c) => c.group === group)
            .map((c) => (
              <List.Item
                key={c.id}
                title={c.title}
                subtitle={c.hint}
                icon={LEVEL_ICON[c.level]}
                accessories={[{ text: c.detail, tooltip: c.detail }]}
                actions={actions}
              />
            ))}
        </List.Section>
      ))}
    </List>
  );
}
