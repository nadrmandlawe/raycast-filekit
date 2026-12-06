import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMMAND_CATEGORY } from "../../src/lib/home/catalog";
import { homeSpec, pushRecentItem, togglePinned } from "../../src/lib/home/state";
import { suggestActions } from "../../src/lib/home/suggest";
import { decodeDocument } from "../../src/lib/storage/versioned";

const pkg = JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8")) as {
  commands: { name: string; disabledByDefault?: boolean }[];
};

describe("FileKit Home", () => {
  it("places every command in a category", () => {
    const missing = pkg.commands.map((c) => c.name).filter((n) => n !== "filekit-home" && !(n in COMMAND_CATEGORY));
    expect(missing).toEqual([]);
    const stale = Object.keys(COMMAND_CATEGORY).filter((n) => !pkg.commands.some((c) => c.name === n));
    expect(stale).toEqual([]);
  });

  it("shows only the main commands by default", () => {
    const visible = pkg.commands.filter((c) => !c.disabledByDefault).map((c) => c.name);
    expect(visible).toEqual([
      "filekit-home",
      "new-file",
      "quick-new-file",
      "new-folder",
      "undo-last-operation",
      "file-actions",
      "organize-toolkit",
      "finder-toolkit",
      "developer-toolkit",
      "automation-toolkit",
      "copy-path",
      "batch-rename",
      "convert-files",
      "pdf-toolkit",
      "media-toolkit",
      "security-privacy",
      // Background command; it has to be enabled for automations to run.
      "run-automations",
      "search-files",
    ]);
  });

  it("keeps pinned and recent items tidy", () => {
    let s = homeSpec.fallback();
    s = togglePinned(s, "cmd:new-file");
    s = togglePinned(s, "action:copy-path");
    s = togglePinned(s, "cmd:new-file");
    expect(s.pinned).toEqual(["action:copy-path"]);
    for (let i = 0; i < 10; i += 1) s = pushRecentItem(s, `cmd:c${i}`);
    s = pushRecentItem(s, "cmd:c5");
    expect(s.recent[0]).toBe("cmd:c5");
    expect(s.recent.length).toBe(8);
    expect(
      decodeDocument('{"version":1,"data":{"pinned":["cmd:x","bad id",3],"recent":[],"onboarded":true}}', homeSpec),
    ).toEqual({ pinned: ["cmd:x"], recent: [], onboarded: true });
  });

  it("suggests actions that fit the selection", () => {
    expect(suggestActions({ paths: ["/a/proj"], folders: 1 })[0]).toBe("smart-organize");
    expect(suggestActions({ paths: ["/a/x.png", "/a/y.jpg"], folders: 0 })[0]).toBe("convert");
    expect(suggestActions({ paths: ["/a/x.zip"], folders: 0 })[0]).toBe("extract");
    expect(suggestActions({ paths: ["/a/a.json"], folders: 0 })[0]).toBe("format-data");
    expect(suggestActions({ paths: ["/a/a.ts", "/a/b.ts"], folders: 0 })[0]).toBe("compare");
    expect(suggestActions({ paths: ["/a/a.ts"], folders: 0 })[0]).toBe("editor");
    expect(suggestActions({ paths: [], folders: 0 })).toEqual([]);
  });
});
