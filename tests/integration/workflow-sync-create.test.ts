import { mkdir, readdir, readFile, utimes, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { probeCapabilities } from "../../extension/src/lib/convert/capabilities";
import type { Capabilities } from "../../extension/src/lib/convert/types";
import { createJournal } from "../../extension/src/lib/operations/journal";
import { undoOperation } from "../../extension/src/lib/operations/undo";
import { PRESET_RULES } from "../../extension/src/lib/organize/rules";
import { createMemoryStore } from "../../extension/src/lib/storage/versioned";
import { VERSIONS_DIR } from "../../extension/src/lib/sync/compare";
import { checkWorkflow } from "../../extension/src/lib/workflows/check";
import { dryRunWorkflow } from "../../extension/src/lib/workflows/dryrun";
import {
  describeStep,
  newWorkflow,
  runWorkflow,
  validateStep,
  type WorkflowContext,
} from "../../extension/src/lib/workflows/engine";
import { workflowPresets } from "../../extension/src/lib/workflows/presets";
import type { Workflow, WorkflowStep } from "../../extension/src/lib/workflows/types";
import { fakeTrash, handlers, tempDir } from "../helpers";

let caps: Capabilities;
beforeAll(async () => {
  caps = await probeCapabilities([]);
});

const T0 = new Date("2024-01-01T10:00:00Z");
const wf = (steps: WorkflowStep[]): Workflow => ({ ...newWorkflow("Steps"), steps });
const ctx = (): WorkflowContext => ({ caps, handlers: handlers().handlers, quality: 80, rules: PRESET_RULES });

async function put(path: string, content: string, when = T0) {
  await mkdir(join(path, ".."), { recursive: true });
  await writeFile(path, content);
  await utimes(path, when, when);
}

describe("sync step", () => {
  it("syncs each selected folder into the destination, and Undo reverses it", async () => {
    const root = await tempDir();
    const src = join(root, "Projects");
    const backups = join(root, "Backups");
    await put(join(src, "a.txt"), "new a", new Date(T0.getTime() + 60_000));
    await put(join(src, "sub", "b.txt"), "b");
    await put(join(backups, "Projects", "a.txt"), "old a");
    await put(join(backups, "Projects", "extra.txt"), "only in backup");
    await put(join(root, "loose.txt"), "a file, not a folder");

    const step: WorkflowStep = { type: "sync", destination: backups, mode: "mirror" };
    const dry = await dryRunWorkflow([src, join(root, "loose.txt")], wf([step]), {
      caps,
      rules: PRESET_RULES,
      inputs: {},
      reviewDir: join(root, "Review"),
    });
    expect(dry[0].notes.join("\n")).toContain("Projects: 1 to copy, 1 to replace, 1 to remove");
    expect(dry[0].notes.join("\n")).toContain("1 file(s) skipped");
    expect(await readFile(join(backups, "Projects", "a.txt"), "utf8")).toBe("old a");

    const r = await runWorkflow([src, join(root, "loose.txt")], wf([step]), ctx());
    expect(r.status).toBe("success");
    expect(r.paths).toEqual([join(backups, "Projects"), join(root, "loose.txt")]);
    expect(await readFile(join(backups, "Projects", "a.txt"), "utf8")).toBe("new a");
    expect(await readFile(join(backups, "Projects", "sub", "b.txt"), "utf8")).toBe("b");
    expect((await readdir(join(backups, "Projects"))).sort()).toEqual([VERSIONS_DIR, "a.txt", "sub"]);

    const journal = createJournal(createMemoryStore(), { enabled: true, maxEntries: 10 });
    expect(r.records).toHaveLength(1);
    const op = (await journal.record(r.records[0]))!;
    expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
    expect(await readFile(join(backups, "Projects", "a.txt"), "utf8")).toBe("old a");
    expect(await readFile(join(backups, "Projects", "extra.txt"), "utf8")).toBe("only in backup");
  });

  it("creates the destination when it's missing, and refuses to sync a folder into itself", async () => {
    const root = await tempDir();
    const src = join(root, "Notes");
    await put(join(src, "n.md"), "n");
    const r = await runWorkflow(
      [src],
      wf([{ type: "sync", destination: join(root, "New", "Place"), mode: "update" }]),
      ctx(),
    );
    expect(r.status).toBe("success");
    expect(await readFile(join(root, "New", "Place", "Notes", "n.md"), "utf8")).toBe("n");

    const inside = await runWorkflow([src], wf([{ type: "sync", destination: src, mode: "update" }]), ctx());
    expect(inside.status).toBe("failed");
    expect(inside.logs[0].error).toContain("into itself");
  });
});

describe("create file step", () => {
  it("writes a file into each selected folder, never over an existing one, and Undo removes it", async () => {
    const root = await tempDir();
    const one = join(root, "one");
    const two = join(root, "two");
    await mkdir(one);
    await put(join(two, "README.md"), "mine");
    const step: WorkflowStep = { type: "createFile", name: "README.md", content: "# {{folder}}\n" };
    const r = await runWorkflow([one, two], wf([step]), ctx());
    expect(r.status).toBe("success");
    expect(await readFile(join(one, "README.md"), "utf8")).toBe("# one\n");
    expect(await readFile(join(two, "README.md"), "utf8")).toBe("mine");
    expect(await readFile(join(two, "README 2.md"), "utf8")).toBe("# two\n");
    expect(r.paths).toEqual([one, two]);

    const journal = createJournal(createMemoryStore(), { enabled: true, maxEntries: 10 });
    const op = (await journal.record(r.records[0]))!;
    expect((await undoOperation(op, fakeTrash().trash)).status).toBe("undone");
    expect(await readdir(one)).toEqual([]);
    expect(await readdir(two)).toEqual(["README.md"]);
  });

  it("writes next to selected files, and fills in inputs", async () => {
    const root = await tempDir();
    await put(join(root, "a.txt"), "a");
    const w = { ...wf([{ type: "createFile", name: "{input.who}.txt", content: "for {input.who}" }]) };
    w.inputs = [{ key: "who", label: "Who", defaultValue: "x" }];
    const r = await runWorkflow([join(root, "a.txt")], w, { ...ctx(), inputs: { who: "Sam" } });
    expect(r.status).toBe("success");
    expect(await readFile(join(root, "Sam.txt"), "utf8")).toBe("for Sam");
    expect(await checkWorkflow(w, PRESET_RULES)).toEqual([]);
  });
});

describe("new steps are validated, described and offered as templates", () => {
  it("accepts only well-formed steps", () => {
    expect(validateStep({ type: "sync", destination: "~/Backups", mode: "mirror" })).toEqual({
      type: "sync",
      destination: "~/Backups",
      mode: "mirror",
    });
    expect(validateStep({ type: "sync", destination: "relative/path", mode: "update" })).toBeUndefined();
    expect(validateStep({ type: "sync", destination: "~/x", mode: "two-way" })).toBeUndefined();
    expect(validateStep({ type: "createFile", name: "README.md" })).toEqual({ type: "createFile", name: "README.md" });
    expect(validateStep({ type: "createFile", name: "../escape.md" })).toBeUndefined();
    expect(validateStep({ type: "createFile", name: "" })).toBeUndefined();
    expect(describeStep({ type: "sync", destination: "/Volumes/Backup", mode: "copy-new" })).toBe(
      "Sync into Backup (Add Only)",
    );
    expect(describeStep({ type: "createFile", name: "README.md" })).toBe("Create “README.md”");
  });

  it("warns before a mirror", async () => {
    const issues = await checkWorkflow(wf([{ type: "sync", destination: "/tmp", mode: "mirror" }]), PRESET_RULES);
    expect(issues.map((i) => i.message).join("\n")).toContain("mirrors");
  });

  it("ships ready-made workflows for renaming, backups and new files", () => {
    const names = workflowPresets().map((p) => p.workflow.name);
    expect(names).toEqual(expect.arrayContaining(["Batch Rename", "Back Up Folders", "Add README"]));
    for (const p of workflowPresets()) expect(p.workflow.steps.every((s) => validateStep(s) !== undefined)).toBe(true);
  });
});
