import fc from "fast-check";
import { chmod, mkdir, readdir, readFile, rename, rm, utimes, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import runAutomations from "../../extension/src/run-automations";
import { clipboardFile } from "../../extension/src/lib/clipboard/content";
import { probeCapabilities } from "../../extension/src/lib/convert/capabilities";
import type { Capabilities } from "../../extension/src/lib/convert/types";
import { createJournal } from "../../extension/src/lib/operations/journal";
import { undoOperation } from "../../extension/src/lib/operations/undo";
import { PRESET_RULES } from "../../extension/src/lib/organize/rules";
import { raycastStorage } from "../../extension/src/lib/storage/kv";
import { createMemoryStore } from "../../extension/src/lib/storage/versioned";
import { VERSIONS_DIR } from "../../extension/src/lib/sync/compare";
import { BUILT_IN_TEMPLATES, defaultNameFor } from "../../extension/src/lib/templates/registry";
import { renderTemplate } from "../../extension/src/lib/templates/render";
import {
  type Automation,
  blockedReason,
  createAutomationStateStore,
  createAutomationStore,
  snapshotFolder,
} from "../../extension/src/lib/workflows/automation";
import { checkWorkflow } from "../../extension/src/lib/workflows/check";
import { dryRunWorkflow } from "../../extension/src/lib/workflows/dryrun";
import {
  commonParent,
  createWorkflowStore,
  isWithin,
  newWorkflow,
  runWorkflow,
  syncTargets,
  validateStep,
  type WorkflowContext,
} from "../../extension/src/lib/workflows/engine";
import { createSyncOriginStore, otherOrigin, withOrigin } from "../../extension/src/lib/workflows/sync-origins";
import { workflowPresets } from "../../extension/src/lib/workflows/presets";
import { MAX_CREATE_CONTENT, type Workflow, type WorkflowStep } from "../../extension/src/lib/workflows/types";
import { fakeTrash, handlers, tempDir } from "../helpers";

// The issues found in the Store review, and the wider rules they broke.

let caps: Capabilities;
beforeAll(async () => {
  caps = await probeCapabilities([]);
});

const HOUR = 3_600_000;
const wf = (steps: WorkflowStep[]): Workflow => ({ ...newWorkflow("Steps"), steps });
const ctx = (more: Partial<WorkflowContext> = {}): WorkflowContext => ({
  caps,
  handlers: handlers().handlers,
  quality: 80,
  rules: [],
  ...more,
});
const dry = (paths: string[], steps: WorkflowStep[]) =>
  dryRunWorkflow(paths, wf(steps), { caps, rules: [], inputs: {}, reviewDir: "/tmp/Review" });

async function put(path: string, content: string, when = new Date(Date.now() - HOUR)) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
  await utimes(path, when, when);
}
const read = (path: string) => readFile(path, "utf8");

describe("syncing folders that share a name", () => {
  it("keeps each one in its own place, whatever the order, and the dry run shows the same places", async () => {
    const root = await tempDir();
    const [a, b, dest] = [join(root, "a", "src"), join(root, "b", "src"), join(root, "Backup")];
    await put(join(a, "only-a.txt"), "a");
    await put(join(b, "only-b.txt"), "b");
    const step: WorkflowStep = { type: "sync", destination: dest, mode: "mirror" };
    const planned = await dry([a, b], [step]);
    const first = await runWorkflow([a, b], wf([step]), ctx());
    expect(first.paths).toEqual([join(dest, "a - src"), join(dest, "b - src")]);
    expect(planned[0].outputs).toEqual(first.paths);
    await runWorkflow([b, a], wf([step]), ctx());
    expect(await readdir(join(dest, "a - src"))).toEqual(["only-a.txt"]);
    expect(await readdir(join(dest, "b - src"))).toEqual(["only-b.txt"]);
  });

  it("uses the plain name when nothing clashes, and treats names that differ only in case as a clash", () => {
    expect(syncTargets(["/x/one", "/x/two"], "/d")).toEqual(
      new Map([
        ["/x/one", "/d/one"],
        ["/x/two", "/d/two"],
      ]),
    );
    expect([...syncTargets(["/x/Src", "/y/src"], "/d").values()]).toEqual(["/d/x - Src", "/d/y - src"]);
  });

  it("never gives two folders the same place, for any selection in any order", () => {
    const part = fc.constantFrom("a", "A", "b", "src", "a - src", "é", "e\u0301");
    const path = fc.array(part, { minLength: 1, maxLength: 4 }).map((p) => `/${p.join("/")}`);
    fc.assert(
      fc.property(fc.uniqueArray(path, { minLength: 1, maxLength: 8 }), (folders) => {
        const targets = syncTargets(folders, "/dest");
        expect(targets.size).toBe(folders.length);
        const names = [...targets.values()].map((t) => t.normalize("NFC").toLowerCase());
        expect(new Set(names).size).toBe(folders.length);
        for (const t of targets.values()) expect(dirname(t)).toBe("/dest");
        const reversed = syncTargets([...folders].reverse(), "/dest");
        for (const f of folders) expect(reversed.get(f)).toBe(targets.get(f));
      }),
    );
  });
});

describe("syncing folders that share a name in separate runs", () => {
  async function setup() {
    const root = await tempDir();
    const [a, b, dest] = [join(root, "a", "src"), join(root, "b", "src"), join(root, "Backup")];
    await put(join(a, "a.txt"), "a");
    await put(join(b, "b.txt"), "b");
    const store = createSyncOriginStore(createMemoryStore());
    const origins = {
      read: store.read,
      remember: (d: string, s: string) => store.update((o) => withOrigin(o, d, s)),
    };
    const step: WorkflowStep = { type: "sync", destination: dest, mode: "mirror" };
    const run = (paths: string[]) => runWorkflow(paths, wf([step]), ctx({ origins }));
    return { root, a, b, dest, store, step, run };
  }

  it("stops before changing anything, and the dry run says so", async () => {
    const { root, a, b, dest, store, step, run } = await setup();
    expect((await run([a])).status).toBe("success");
    const other = join(root, "other");
    await put(join(other, "o.txt"), "o");
    const preview = await dryRunWorkflow([b], wf([step]), {
      caps,
      rules: [],
      inputs: {},
      reviewDir: "/tmp/Review",
      origins: await store.read(),
    });
    expect(preview[0].notes.join("\n")).toContain("This step would stop");
    const r = await run([other, b]);
    expect(r.status).toBe("failed");
    expect(r.logs[0].error).toContain(`already holds the copy of ${a}`);
    expect(r.records).toEqual([]);
    expect(await readdir(dest)).toEqual(["src"]);
    expect(await readdir(join(dest, "src"))).toEqual(["a.txt"]);
  });

  it("keeps syncing the same folder, and carries on after it was moved", async () => {
    const { root, a, dest, run } = await setup();
    await run([a]);
    expect((await run([a])).status).toBe("success");
    const moved = join(root, "moved", "src");
    await mkdir(dirname(moved));
    await rename(a, moved);
    await put(join(moved, "more.txt"), "more");
    expect((await run([moved])).status).toBe("success");
    expect((await readdir(join(dest, "src"))).sort()).toEqual(["a.txt", "more.txt"]);
  });

  it("allows a new source once the old copy is gone, but not while the old source's drive is away", async () => {
    const { a, b, dest, run } = await setup();
    await run([a]);
    expect(
      await otherOrigin(withOrigin({}, join(dest, "src"), "/Volumes/Not Connected/src"), join(dest, "src"), b),
    ).toBe("/Volumes/Not Connected/src");
    await rm(join(dest, "src"), { recursive: true });
    expect((await run([b])).status).toBe("success");
  });
});

describe("a sync where some items fail", () => {
  /** Two folders; one file in the first can't be read. */
  async function setup() {
    const root = await tempDir();
    const [one, two, dest] = [join(root, "one"), join(root, "two"), join(root, "Backup")];
    await put(join(one, "good.txt"), "good");
    await put(join(one, "locked.txt"), "locked");
    await put(join(two, "later.txt"), "later");
    await chmod(join(one, "locked.txt"), 0o000);
    const step: WorkflowStep = { type: "sync", destination: dest, mode: "update" };
    const next: WorkflowStep = { type: "createFile", name: "after.txt" };
    return { one, two, dest, step, next };
  }

  it("fails the step and stops, but syncs everything it can and can undo it", async () => {
    const { one, two, dest, step, next } = await setup();
    const r = await runWorkflow([one, two], wf([step, next]), ctx());
    expect(r.status).toBe("failed");
    expect(r.failedStep).toBe(0);
    expect(r.logs.map((l) => l.status)).toEqual(["failed", "not-run"]);
    expect(r.logs[0].error).toContain("one/locked.txt");
    expect(await read(join(dest, "one", "good.txt"))).toBe("good");
    expect(await read(join(dest, "two", "later.txt"))).toBe("later");

    const journal = createJournal(createMemoryStore(), { enabled: true, maxEntries: 10 });
    for (const record of [...r.records].reverse()) {
      const op = (await journal.record(record))!;
      expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
    }
    expect(await readdir(join(dest, "one")).catch(() => [])).toEqual([]);
    expect(await readdir(join(dest, "two")).catch(() => [])).toEqual([]);
  });

  it("follows the step's own error policy", async () => {
    const skip = await setup();
    const skipped = await runWorkflow([skip.one], wf([{ ...skip.step, onError: "skip" }, skip.next]), ctx());
    expect(skipped.status).toBe("partial");
    expect(skipped.logs.map((l) => l.status)).toEqual(["skipped", "done"]);

    const retry = await setup();
    const retried = await runWorkflow([retry.one], wf([{ ...retry.step, onError: "retry" }]), ctx());
    expect(retried.status).toBe("failed");
    // Trying again doesn't copy or record what already worked a second time.
    expect(retried.records.flatMap((r) => r.items.map((i) => basename(i.path)))).toEqual(["good.txt"]);
  });
});

describe("where files next to a selection are written", () => {
  it("creates a file in each folder that holds selected files, never above them", async () => {
    const root = await tempDir();
    await put(join(root, "a", "1.txt"), "1");
    await put(join(root, "a", "2.txt"), "2");
    await put(join(root, "a", "sub", "3.txt"), "3");
    const files = [join(root, "a", "1.txt"), join(root, "a", "2.txt"), join(root, "a", "sub", "3.txt")];
    const step: WorkflowStep = { type: "createFile", name: "README.md", content: "{{folder}}" };
    expect((await dry(files, [step]))[0].notes).toEqual(["Creates “README.md” in 2 folders"]);
    const r = await runWorkflow(files, wf([step]), ctx());
    expect(r.status).toBe("success");
    expect(await read(join(root, "a", "README.md"))).toBe("a");
    expect(await read(join(root, "a", "sub", "README.md"))).toBe("sub");
    expect(await readdir(root)).toEqual(["a"]);
  });

  it("writes SHA256SUMS in the deepest folder that holds every file", async () => {
    const root = await tempDir();
    await put(join(root, "a", "1.txt"), "1");
    await put(join(root, "a", "sub", "3.txt"), "3");
    const r = await runWorkflow(
      [join(root, "a", "1.txt"), join(root, "a", "sub", "3.txt")],
      wf([{ type: "checksum" }]),
      ctx(),
    );
    expect(r.status).toBe("success");
    expect(await readdir(root)).toEqual(["a"]);
    const lines = (await read(join(root, "a", "SHA256SUMS"))).trim().split("\n");
    expect(lines.map((l) => l.split("  ")[1])).toEqual(["1.txt", "sub/3.txt"]);
  });

  it("finds a common folder that really holds every file, and no higher than needed", () => {
    const path = fc
      .array(fc.constantFrom("a", "b", "ab"), { minLength: 1, maxLength: 4 })
      .map((p) => `/root/${p.join("/")}/f.txt`);
    fc.assert(
      fc.property(fc.array(path, { minLength: 1, maxLength: 6 }), (paths) => {
        const parent = commonParent(paths);
        for (const p of paths) expect(isWithin(p, parent)).toBe(true);
        const next = new Set(paths.map((p) => p.slice(parent.length + 1).split("/")[0]));
        // Either a file is right there, or the paths part ways there.
        expect(paths.some((p) => dirname(p) === parent) || next.size > 1).toBe(true);
      }),
    );
    expect(commonParent(["/Volumes/A/x.txt", "/Users/me/y.txt"])).toBe("/Volumes/A");
  });
});

describe("file templates in a Create File step", () => {
  it("fills in every built-in template without leaving placeholders or stray braces", async () => {
    const now = new Date(2026, 1, 3);
    for (const t of BUILT_IN_TEMPLATES) {
      const dir = await tempDir();
      const step: WorkflowStep = { type: "createFile", name: defaultNameFor(t, "untitled"), content: t.content };
      expect(validateStep(step), t.id).toBeDefined();
      const r = await runWorkflow([dir], wf([step]), ctx({ now }));
      expect(r.status, t.id).toBe("success");
      const written = await read(join(dir, step.name));
      expect(written, t.id).toBe(renderTemplate(t.content, { fileName: step.name, folderPath: dir, now }));
      expect(written, t.id).not.toMatch(/\{\{(name|folder|date|year)\}\}|\{2026/);
    }
  });

  it("fills in template dates and workflow inputs together", async () => {
    const dir = await tempDir();
    const w = wf([{ type: "createFile", name: "a.md", content: "{{date}} {date} {{year}} {input.who} {{name}}" }]);
    await runWorkflow([dir], w, ctx({ now: new Date(2026, 1, 3), inputs: { who: "Sam" } }));
    expect(await read(join(dir, "a.md"))).toBe("2026-02-03 2026-02-03 2026 Sam a");
  });
});

describe("the ready-made workflows for new files and backups", () => {
  const preset = (name: string) => workflowPresets().find((p) => p.workflow.name === name)!.workflow;
  const defaults = (w: Workflow) => Object.fromEntries(w.inputs.map((i) => [i.key, i.defaultValue]));

  it("pass their own checks", async () => {
    for (const { workflow } of workflowPresets()) {
      const issues = await checkWorkflow(workflow, PRESET_RULES);
      expect(
        issues.filter((i) => i.level === "error"),
        workflow.name,
      ).toEqual([]);
    }
  });

  it("save the clipboard and start a dated notes file", async () => {
    const dir = await tempDir();
    const now = new Date(2026, 1, 3, 9, 5);
    const clip = preset("Save Clipboard Here");
    const readClipboard = () => clipboardFile({ text: "hello" });
    expect((await runWorkflow([dir], clip, ctx({ now, readClipboard, inputs: defaults(clip) }))).status).toBe(
      "success",
    );
    const notes = preset("Add Notes for Today");
    expect((await runWorkflow([dir], notes, ctx({ now, inputs: defaults(notes) }))).status).toBe("success");
    expect((await readdir(dir)).sort()).toEqual(["2026-02-03 Notes.md", "Clipboard 2026-02-03 09.05.txt"]);
    expect(await read(join(dir, "2026-02-03 Notes.md"))).toBe(`# Notes\n\n${basename(dir)}, 2026-02-03\n\n- `);
  });

  it("back up and zip a project", async () => {
    const root = await tempDir();
    await put(join(root, "app", "a.txt"), "a");
    const w = preset("Back Up and Zip Projects");
    const steps = w.steps.map((s) => (s.type === "sync" ? { ...s, destination: join(root, "Backups") } : s));
    const r = await runWorkflow(
      [join(root, "app")],
      { ...w, steps },
      ctx({ now: new Date(2026, 1, 3), inputs: defaults(w) }),
    );
    expect(r.status).toBe("success");
    expect((await readdir(join(root, "Backups"))).sort()).toEqual(["Projects 2026-02-03.zip", "app"]);
    expect((await readdir(join(root, "Backups", "app"))).sort()).toEqual(["TREE.md", "a.txt"]);
  });
});

describe("workflows never disappear after saving", () => {
  it("accepts content up to the limit and nothing longer", () => {
    const step = (n: number) => ({ type: "createFile", name: "a.md", content: "x".repeat(n) });
    expect(validateStep(step(MAX_CREATE_CONTENT))).toBeDefined();
    expect(validateStep(step(MAX_CREATE_CONTENT + 1))).toBeUndefined();
  });

  it("loads every ready-made workflow back exactly as it was saved", async () => {
    const store = createWorkflowStore(createMemoryStore());
    const saved = workflowPresets().map((p) => p.workflow);
    await store.write(saved);
    expect(await store.read()).toEqual(saved);
  });
});

describe("automating a workflow that syncs", () => {
  const backUp = () => workflowPresets().find((p) => p.workflow.name === "Back Up Folders")!.workflow;

  async function setup(kind: Automation["kind"], change: (w: Workflow, dest: string) => Workflow = (w) => w) {
    const root = await tempDir();
    const [folder, dest] = [join(root, "Projects"), join(root, "Backup")];
    const preset = backUp();
    const w = change({ ...preset, steps: [{ ...preset.steps[0], destination: dest } as WorkflowStep] }, dest);
    await createWorkflowStore(raycastStorage).write([w]);
    await createAutomationStore(raycastStorage).write([
      { workflowId: w.id, kind, folder, everyMinutes: 15, enabled: true, approved: false },
    ]);
    const state = async () => (await createAutomationStateStore(raycastStorage).read())[w.id];
    return { root, folder, dest, state };
  }
  /** Ages a folder and everything in it, so nothing looks like it's still being written. */
  async function settle(folder: string, when = new Date(Date.now() - HOUR)) {
    for (const e of await readdir(folder, { withFileTypes: true })) {
      if (e.isDirectory()) await settle(join(folder, e.name), when);
      else await utimes(join(folder, e.name), when, when);
    }
    await utimes(folder, when, when);
  }
  const clear = async () => {
    await createAutomationStore(raycastStorage).write([]);
    await createAutomationStateStore(raycastStorage).write({});
    await createWorkflowStore(raycastStorage).write([]);
    await createSyncOriginStore(raycastStorage).clear();
  };
  beforeEach(clear);
  afterEach(clear);
  afterEach(() => void vi.useRealTimers());

  it("backs up the subfolders on a schedule", async () => {
    const { folder, dest, state } = await setup("schedule");
    await put(join(folder, "app", "src", "main.ts"), "main");
    await put(join(folder, "site", "index.html"), "html");
    await put(join(folder, "loose.txt"), "loose");
    await runAutomations();
    expect((await state()).lastResult).toBe("success: 3 items");
    expect(await read(join(dest, "app", "src", "main.ts"))).toBe("main");
    expect(await read(join(dest, "site", "index.html"))).toBe("html");
  });

  it("notices an edit deep inside a watched subfolder, and backs up only that one", async () => {
    const { folder, dest } = await setup("watch");
    await put(join(folder, "app", "src", "main.ts"), "old");
    await put(join(folder, "site", "index.html"), "html");
    await settle(folder);
    await runAutomations();
    expect(await readdir(dest).catch(() => "nothing yet")).toBe("nothing yet");
    // Saving a nested file doesn't change the time of the folders above it.
    await put(join(folder, "app", "src", "main.ts"), "edited", new Date(Date.now() - HOUR / 2));
    const older = new Date(Date.now() - HOUR);
    await utimes(join(folder, "app", "src"), older, older);
    await runAutomations();
    expect(await read(join(dest, "app", "src", "main.ts"))).toBe("edited");
    expect(await readdir(dest)).toEqual(["app"]);
  });

  it("doesn't start itself again when it writes inside a watched subfolder", async () => {
    const { folder } = await setup("watch", (w) => ({
      ...w,
      steps: [{ type: "createFile", name: "log.txt" }, ...w.steps],
    }));
    await put(join(folder, "app", "a.txt"), "a");
    await settle(folder);
    await runAutomations();
    await put(join(folder, "app", "a.txt"), "b", new Date(Date.now() - HOUR / 2));
    await runAutomations();
    expect((await readdir(join(folder, "app"))).sort()).toEqual(["a.txt", "log.txt"]);
    // Later checks, when what the workflow wrote is old enough to count as settled.
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 60_000 });
    await runAutomations();
    vi.setSystemTime(Date.now() + 60_000);
    await runAutomations();
    vi.useRealTimers();
    expect((await readdir(join(folder, "app"))).sort()).toEqual(["a.txt", "log.txt"]);
  });

  it("leaves out the backup itself when it's inside the automated folder", async () => {
    const { folder, dest, state } = await setup("schedule", (w) => w);
    const inside = join(folder, "Backups");
    const [w] = await createWorkflowStore(raycastStorage).read();
    await createWorkflowStore(raycastStorage).write([
      { ...w, steps: [{ type: "sync", destination: inside, mode: "mirror" }] },
    ]);
    await put(join(folder, "app", "a.txt"), "a");
    await put(join(inside, "app", "old.txt"), "old");
    await runAutomations();
    expect((await state()).lastResult).toBe("success: 1 items");
    expect((await readdir(join(inside, "app"))).sort()).toEqual([VERSIONS_DIR, "a.txt"]);
    expect(await readdir(dest).catch(() => "unused")).toBe("unused");
  });

  it("still leaves folders alone for workflows that don't sync", async () => {
    const dir = await tempDir();
    await put(join(dir, "app", "a.txt"), "a");
    await put(join(dir, "b.txt"), "b");
    expect(Object.keys(await snapshotFolder(dir))).toEqual(["b.txt"]);
    await put(join(dir, ".git", "x"), "x");
    expect(Object.keys(await snapshotFolder(dir, { subfolders: true })).sort()).toEqual(["app", "b.txt"]);
  });
});

describe("sync preview", () => {
  it("lists every change before anything happens, and the run does exactly that", async () => {
    const root = await tempDir();
    const [src, dest] = [join(root, "src"), join(root, "Backup")];
    const old = new Date(Date.now() - 2 * HOUR);
    await put(join(src, "changed.txt"), "new");
    await put(join(src, "added.txt"), "added");
    await put(join(dest, "src", "changed.txt"), "old!", old);
    await put(join(dest, "src", "gone.txt"), "gone", old);
    const step: WorkflowStep = { type: "sync", destination: dest, mode: "mirror" };
    const [preview] = await dry([src], [step]);
    expect(preview.changes).toEqual([
      {
        folder: src,
        dest: join(dest, "src"),
        items: [
          { kind: "copy", rel: "added.txt" },
          { kind: "replace", rel: "changed.txt" },
          { kind: "remove", rel: "gone.txt" },
        ],
      },
    ]);
    const r = await runWorkflow([src], wf([step]), ctx());
    expect(r.records.flatMap((x) => x.items)).toHaveLength(3);
    expect((await dry([src], [step]))[0].changes?.[0].items).toEqual([]);
  });

  it("lists what goes into a backup that doesn't exist yet", async () => {
    const root = await tempDir();
    await put(join(root, "src", "sub", "a.txt"), "a");
    await put(join(root, "src", "b.txt"), "b");
    const [preview] = await dry(
      [join(root, "src")],
      [{ type: "sync", destination: join(root, "New"), mode: "update" }],
    );
    expect(preview.changes?.[0].items).toEqual([
      { kind: "copy", rel: "b.txt" },
      { kind: "copy", rel: "sub" },
    ]);
    expect(await readdir(root)).toEqual(["src"]);
  });

  it("warns when a Trash step would remove the copies a Sync step made", async () => {
    const issues = await checkWorkflow(
      wf([{ type: "sync", destination: "/tmp", mode: "update" }, { type: "trash" }]),
      [],
    );
    expect(issues.map((i) => i.message)).toContain("Step 2 trashes the copies an earlier Sync step made");
  });
});

describe("saving the clipboard from a workflow", () => {
  const step: WorkflowStep = { type: "createFile", name: "clip", from: "clipboard" };

  it("saves text, links, images and copied files with the right extension, and Undo removes them", async () => {
    const root = await tempDir();
    await put(join(root, "original.csv"), "1,2");
    const png = async () => new Uint8Array([137, 80, 78, 71]);
    const cases = [
      [{ text: '{"a":1}' }, "clip.json", '{"a":1}'],
      [{ text: "https://example.com" }, "clip.webloc", undefined],
      [{ hasImage: true }, "clip.png", undefined],
      [{ file: join(root, "original.csv") }, "clip.csv", "1,2"],
    ] as const;
    for (const [snapshot, name, content] of cases) {
      const dir = await tempDir();
      const r = await runWorkflow([dir], wf([step]), ctx({ readClipboard: () => clipboardFile(snapshot, png) }));
      expect(r.status).toBe("success");
      expect(await readdir(dir)).toEqual([name]);
      if (content) expect(await read(join(dir, name))).toBe(content);
      const op = (await createJournal(createMemoryStore(), { enabled: true, maxEntries: 5 }).record(r.records[0]))!;
      expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
      expect(await readdir(dir)).toEqual([]);
    }
  });

  it("keeps a name that has an extension, never overwrites, and fails on an empty clipboard", async () => {
    const dir = await tempDir();
    await put(join(dir, "note.md"), "mine");
    const named: WorkflowStep = { ...step, name: "note.md" };
    await runWorkflow([dir], wf([named]), ctx({ readClipboard: () => clipboardFile({ text: "hello" }) }));
    expect(await read(join(dir, "note.md"))).toBe("mine");
    expect(await read(join(dir, "note 2.md"))).toBe("hello");
    const empty = await runWorkflow([dir], wf([named]), ctx({ readClipboard: () => clipboardFile({}) }));
    expect(empty.status).toBe("failed");
    expect(empty.logs[0].error).toBe("The clipboard is empty");
  });

  it("only works in runs someone starts", async () => {
    const dir = await tempDir();
    const r = await runWorkflow([dir], wf([step]), ctx());
    expect(r.status).toBe("failed");
    expect(await readdir(dir)).toEqual([]);
    const a: Automation = {
      workflowId: "w",
      kind: "watch",
      folder: dir,
      everyMinutes: 15,
      enabled: true,
      approved: true,
    };
    expect(blockedReason(a, wf([step]))).toContain("clipboard");
    expect(validateStep(step)).toEqual(step);
  });
});
