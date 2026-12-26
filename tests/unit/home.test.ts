import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TOOLKITS } from "../../extension/src/components/hub/toolkits";
import { HOME_TOOLS } from "../../extension/src/components/home/home-tools";
import { allFileActions } from "../../extension/src/components/registry";
import { COMMAND_CATEGORY } from "../../extension/src/lib/home/catalog";
import { homeSpec, pushRecentItem, togglePinned } from "../../extension/src/lib/home/state";
import { folderKind, suggestActions } from "../../extension/src/lib/home/suggest";
import { decodeDocument } from "../../extension/src/lib/storage/versioned";

const pkg = JSON.parse(readFileSync(join(__dirname, "../../extension/package.json"), "utf8")) as {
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
      "new-folder",
      "undo-last-operation",
      "file-actions",
      "organize-toolkit",
      "finder-toolkit",
      "developer-toolkit",
      "automation-toolkit",
      "copy-path",
      "convert-files",
      "pdf-toolkit",
      "media-toolkit",
      "security-privacy",
      "search-files",
    ]);
  });

  it("offers creating files and comparing folders only here, not as commands, toolkit tools or File Actions", () => {
    expect(HOME_TOOLS.map((t) => t.name)).toEqual([
      "new-file",
      "quick-new-file",
      "new-from-clipboard",
      "new-from-clipboard-as",
      "manage-templates",
      "compare-sync",
    ]);
    const elsewhere = new Set([
      ...pkg.commands.map((c) => c.name),
      ...TOOLKITS.flatMap((t) => t.sections.flatMap((s) => s.tools.map((x) => x.command))),
      ...allFileActions().map((a) => a.id),
    ]);
    for (const name of [...HOME_TOOLS.map((t) => t.name), "compare-folders", "sync-folder"])
      expect(elsewhere.has(name), name).toBe(false);
  });

  it("opens every tool of its own, with an icon in light and dark", () => {
    const assets = join(__dirname, "../../extension/assets");
    for (const t of HOME_TOOLS) {
      expect(Boolean(t.view) !== Boolean(t.run), t.name).toBe(true);
      if (t.view) expect(() => renderToStaticMarkup(createElement(Fragment, null, t.view?.()))).not.toThrow();
      expect(existsSync(join(assets, t.icon)), t.icon).toBe(true);
      expect(existsSync(join(assets, t.icon.replace(".png", "@dark.png"))), t.icon).toBe(true);
    }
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
    expect(suggestActions({ paths: ["/a/proj"], folders: 1 })[0]).toBe("terminal");
    expect(suggestActions({ paths: ["/a/proj"], folders: 1, contents: ["package.json", "src"] })).toContain(
      "project-inspector",
    );
    const photos = suggestActions({ paths: ["/a/Photos"], folders: 1, contents: ["a.jpg", "b.heic", "c.png"] });
    expect(photos[0]).toBe("find-duplicates");
    expect(photos).not.toContain("project-inspector");
    expect(photos).not.toContain("terminal");
    expect(suggestActions({ paths: ["/a/Music"], folders: 1, contents: ["a.mp3", "b.m4a"] })[0]).toBe(
      "find-duplicates",
    );
    expect(suggestActions({ paths: ["/a/Docs"], folders: 1, contents: ["a.pdf", "b.docx", "c.xlsx"] })[0]).toBe(
      "search-here",
    );
    expect(
      suggestActions({ paths: ["/a/Downloads"], folders: 1, contents: ["a.pdf", "b.zip", "c.png", "d.dmg"] }),
    ).toEqual(["clean-up", "find-duplicates", "analyze-folder", "search-here", "compress"]);
    expect(suggestActions({ paths: ["/a/Empty"], folders: 1, contents: [".DS_Store", "sub"] })[0]).toBe("clean-up");
    expect(suggestActions({ paths: ["/a/x.png", "/a/y.jpg"], folders: 0 })[0]).toBe("convert");
    expect(suggestActions({ paths: ["/a/x.zip"], folders: 0 })[0]).toBe("extract");
    expect(suggestActions({ paths: ["/a/a.json"], folders: 0 })[0]).toBe("format-data");
    expect(suggestActions({ paths: ["/a/a.ts", "/a/b.ts"], folders: 0 })[0]).toBe("compare");
    expect(suggestActions({ paths: ["/a/a.ts"], folders: 0 })[0]).toBe("editor");
    expect(suggestActions({ paths: [], folders: 0 })).toEqual([]);
    expect(folderKind(["App.xcodeproj", "a.png"])).toBe("project");
    expect(folderKind([".git"])).toBe("project");
    expect(folderKind(["a.png", "b.png", "c.txt"])).toBe("images");
  });
});
