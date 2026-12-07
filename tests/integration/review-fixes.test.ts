import { mkdir, readdir, readFile, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { sortTargets } from "../../extension/src/components/intelligence/AskViews";
import { probeCapabilities } from "../../extension/src/lib/convert/capabilities";
import type { Capabilities } from "../../extension/src/lib/convert/types";
import { compareFingerprint, fingerprint } from "../../extension/src/lib/filesystem/stat";
import { createJournal } from "../../extension/src/lib/operations/journal";
import { undoOperation } from "../../extension/src/lib/operations/undo";
import { PRESET_RULES } from "../../extension/src/lib/organize/rules";
import { createMemoryStore, decodeDocument } from "../../extension/src/lib/storage/versioned";
import { executeSync } from "../../extension/src/lib/sync/execute";
import { newFiles, seenAfterRun, snapshotFolder } from "../../extension/src/lib/workflows/automation";
import { newWorkflow, runWorkflow, type StepRecord } from "../../extension/src/lib/workflows/engine";
import { fakeTrash, handlers, tempDir } from "../helpers";

let caps: Capabilities;
beforeAll(async () => {
  caps = await probeCapabilities([]);
});
const journal = () => createJournal(createMemoryStore(), { enabled: true, maxEntries: 100 });

describe("folders too large to check", () => {
  it("are never trashed by Undo, but can still be moved back", async () => {
    const dir = await tempDir();
    const big = join(dir, "Big Copy");
    await mkdir(big);
    await writeFile(join(big, "a.txt"), "a");
    const print = { ...(await fingerprint(big))!, treeSkipped: true };
    expect(compareFingerprint(print, await fingerprint(big))).toBe("unchecked");
    const t = fakeTrash();
    const copy = (await journal().record({
      type: "copy",
      label: "Copied",
      items: [{ path: big, fingerprint: print }],
    }))!;
    const r = await undoOperation(copy, t.trash);
    expect(r.status).toBe("failed");
    expect(r.summary).toMatch(/too large to check/);
    expect(t.trashed).toEqual([]);
    expect(await readdir(big)).toEqual(["a.txt"]);

    const moved = join(dir, "Moved");
    const back = (await journal().record({
      type: "move",
      label: "Moved",
      items: [{ path: big, originalPath: moved, fingerprint: print }],
    }))!;
    expect((await undoOperation(back, t.trash)).status).toBe("undone");
    expect(await readdir(moved)).toEqual(["a.txt"]);
  });

  it("keep the flag when history is saved and read back", async () => {
    const dir = await tempDir();
    const j = createJournal(createMemoryStore(), { enabled: true, maxEntries: 10 });
    const print = { ...(await fingerprint(dir))!, treeSkipped: true };
    await j.record({ type: "copy", label: "x", items: [{ path: dir, fingerprint: print }] });
    expect((await j.list())[0].items[0].fingerprint.treeSkipped).toBe(true);
    expect(decodeDocument).toBeTypeOf("function");
  });
});

describe("a workflow step that fails partway", () => {
  it("keeps the changes it made before the error, so they can be rolled back", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "a.json"), '{"a":1}');
    await writeFile(join(dir, "b.json"), "{not json");
    const saved: StepRecord[] = [];
    const r = await runWorkflow(
      [join(dir, "a.json"), join(dir, "b.json")],
      { ...newWorkflow("Format"), steps: [{ type: "formatData" }] },
      {
        caps,
        handlers: handlers().handlers,
        quality: 80,
        rules: PRESET_RULES,
        backupRoot: join(dir, ".backups"),
        onRecords: async (recs) => void saved.push(...recs),
      },
    );
    expect(r.status).toBe("failed");
    expect(await readFile(join(dir, "a.json"), "utf8")).toBe('{\n  "a": 1\n}\n');
    expect(r.records).toHaveLength(1);
    expect(r.records[0]).toMatchObject({ type: "edit", items: [{ path: join(dir, "a.json") }] });
    expect(saved).toEqual(r.records);
    expect(r.notes.join()).toMatch(/1 change made before the error can be undone/);
    const op = (await journal().record({ type: "edit", label: "Format", items: r.records[0].items }))!;
    expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
    expect(await readFile(join(dir, "a.json"), "utf8")).toBe('{"a":1}');
  });

  it("keeps copies made before a move or copy fails", async () => {
    const dir = await tempDir();
    await mkdir(join(dir, "out"));
    await writeFile(join(dir, "one.txt"), "1");
    const r = await runWorkflow(
      [join(dir, "one.txt"), join(dir, "missing.txt")],
      { ...newWorkflow("Copy"), steps: [{ type: "copy", destination: join(dir, "out") }] },
      { caps, handlers: handlers().handlers, quality: 80, rules: PRESET_RULES },
    );
    expect(r.status).toBe("failed");
    expect(r.records[0]).toMatchObject({ type: "copy", items: [{ path: join(dir, "out", "one.txt") }] });
  });
});

describe("cancelling a sync", () => {
  it("returns what was done so it can be undone", async () => {
    const root = await tempDir();
    const a = join(root, "a");
    const b = join(root, "b");
    await mkdir(a);
    await mkdir(b);
    for (const n of ["1.txt", "2.txt", "3.txt"]) await writeFile(join(a, n), n);
    const controller = new AbortController();
    const act = (rel: string) => ({
      kind: "copy" as const,
      rel,
      from: "a" as const,
      to: "b" as const,
      isDir: false,
      bytes: 1,
    });
    const r = await executeSync(
      [act("1.txt"), act("2.txt"), act("3.txt")],
      { a, b },
      {
        handlers: handlers().handlers,
        signal: controller.signal,
        onProgress: () => controller.abort(),
      },
    );
    expect(r.cancelled).toBe(true);
    expect(r.done).toBe(1);
    expect(r.items.map((i) => i.path)).toEqual([join(b, "1.txt")]);
    const op = (await journal().record({ type: "sync", label: "Sync", items: r.items }))!;
    expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
    expect(await readdir(b)).toEqual([]);
  });
});

describe("automations", () => {
  it("remember their own outputs at the time the change finished, and nothing else", () => {
    // a.jpg was seen before; b.jpg and c.jpg were picked up at 2 and 3. During the run, the workflow
    // wrote "b (1600px).jpg" (recorded at 9) and edited c.jpg in place (recorded at 6).
    const seen = { "a.jpg": 1, "b.jpg": 2, "c.jpg": 3, "gone.jpg": 4 };
    const touched = new Map([
      ["b (1600px).jpg", 9],
      ["c.jpg", 6],
    ]);
    // Afterwards another app saved b.jpg (12), b (1600px).jpg (13) and c.jpg (14), and a download arrived.
    const after = { "a.jpg": 1, "b.jpg": 12, "b (1600px).jpg": 13, "c.jpg": 14, "new download.pdf": 8 };
    expect(seenAfterRun(seen, touched, after)).toEqual({
      "a.jpg": 1,
      "b.jpg": 2,
      "b (1600px).jpg": 9,
      "c.jpg": 6,
    });
  });

  it("pick up an input edited while the workflow ran, but not one it left alone", () => {
    const next = seenAfterRun({ "b.jpg": 2 }, new Map(), { "b.jpg": 12 });
    expect(newFiles({ "b.jpg": 12 }, next, 12 + 60_000).names).toEqual(["b.jpg"]);
    expect(newFiles({ "b.jpg": 2 }, seenAfterRun({ "b.jpg": 2 }, new Map(), { "b.jpg": 2 }), 60_000).names).toEqual([]);
  });
});

describe("watched folders", () => {
  it("leave out symbolic links, so a renamed link never looks new again", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "real.txt"), "x");
    await symlink(join(dir, "real.txt"), join(dir, "link.txt"));
    expect(Object.keys(await snapshotFolder(dir))).toEqual(["real.txt"]);
  });
});

describe("Suggest Folders", () => {
  it("sorts one selected file within its folder, and a selected folder's contents within it", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "report.pdf"), "x");
    await writeFile(join(dir, ".hidden"), "x");
    expect(await sortTargets([join(dir, "report.pdf")])).toEqual({ root: dir, targets: [join(dir, "report.pdf")] });
    expect(await sortTargets([dir])).toEqual({ root: dir, targets: [join(dir, "report.pdf")] });
  });
});
