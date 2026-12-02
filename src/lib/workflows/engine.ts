import { randomUUID } from "node:crypto";
import { lstat, readdir, rm } from "node:fs/promises";
import { basename, dirname, isAbsolute } from "node:path";
import { compressItems } from "../archive/archive";
import type { Capabilities } from "../convert/types";
import { conversionsFor, convertFile } from "../convert/registry";
import type { ConflictHandlers } from "../filesystem/create";
import { extensionOf } from "../filesystem/names";
import { compareWithDisk, fingerprint, type Fingerprint } from "../filesystem/stat";
import { copyInto, moveInto } from "../filesystem/transfer";
import type { OperationItem, OperationType } from "../operations/types";
import { DEFAULT_RULES, planRenames, type RenameRules } from "../rename/plan";
import { relocateAll } from "../rename/relocate";
import { isRecord, type KeyValueStore, createVersionedStore, type VersionedSpec } from "../storage/versioned";
import { conversionLabel, WORKFLOW_CONVERSIONS } from "./catalog";
import { MAX_STEPS, type Workflow, type WorkflowStep } from "./types";

export function describeStep(step: WorkflowStep): string {
  switch (step.type) {
    case "convert":
      return step.conversionId === "image:resize"
        ? `Resize to ${step.maxDimension ?? 1600} px`
        : conversionLabel(step.conversionId);
    case "rename": {
      const parts: string[] = [];
      if (step.rules.find) parts.push(`replace “${step.rules.find}”`);
      if (step.rules.template !== "{name}") parts.push(`name “${step.rules.template}”`);
      if (step.rules.caseMode !== "keep") parts.push(step.rules.caseMode);
      if (step.rules.prefix) parts.push(`prefix “${step.rules.prefix}”`);
      if (step.rules.suffix) parts.push(`suffix “${step.rules.suffix}”`);
      return `Rename${parts.length ? `: ${parts.join(", ")}` : ""}`;
    }
    case "compress":
      return "Compress to Zip";
    case "copy":
      return `Copy to ${basename(step.destination)}`;
    case "move":
      return `Move to ${basename(step.destination)}`;
  }
}

export interface StepRecord {
  type: OperationType;
  label: string;
  items: OperationItem[];
}

export interface WorkflowContext {
  caps: Capabilities;
  handlers: ConflictHandlers;
  quality: number;
  signal?: AbortSignal;
  onStep?: (index: number, step: WorkflowStep) => void;
}

export interface WorkflowResult {
  paths: string[];
  records: StepRecord[];
  notes: string[];
  removedIntermediates: number;
}

async function produced(path: string): Promise<OperationItem | undefined> {
  const print = await fingerprint(path, { tree: true });
  return print ? { path, fingerprint: print } : undefined;
}

/**
 * Runs the steps in order. Each step works on the paths the previous step produced. Files a step
 * can't handle pass through unchanged. Every step is recorded as its own operation, so Undo can
 * walk back one step at a time.
 */
export async function runWorkflow(paths: string[], workflow: Workflow, ctx: WorkflowContext): Promise<WorkflowResult> {
  let current = [...paths];
  const records: StepRecord[] = [];
  const notes: string[] = [];
  /** Files created by earlier steps in this run, with their fingerprints. */
  const madeHere = new Map<string, Fingerprint>();
  const consumed = new Set<string>();

  for (const [index, step] of workflow.steps.entries()) {
    if (ctx.signal?.aborted) {
      notes.push("Cancelled");
      break;
    }
    ctx.onStep?.(index, step);
    const label = describeStep(step);
    const next: string[] = [];
    const items: OperationItem[] = [];
    let type: OperationType;

    switch (step.type) {
      case "convert": {
        type = "convert";
        let unsupported = 0;
        for (const path of current) {
          if (!conversionsFor(extensionOf(basename(path)), ctx.caps).has(step.conversionId)) {
            unsupported += 1;
            next.push(path);
            continue;
          }
          const result = await convertFile(
            path,
            step.conversionId,
            { quality: ctx.quality, maxDimension: step.maxDimension, signal: ctx.signal },
            ctx.caps,
            ctx.handlers,
          );
          if (result.status === "created") {
            const item = await produced(result.path);
            if (item) {
              items.push(item);
              madeHere.set(result.path, item.fingerprint);
            }
            consumed.add(path);
            next.push(result.path);
          } else {
            next.push(path);
          }
        }
        if (unsupported > 0) notes.push(`${label}: ${unsupported} file${unsupported === 1 ? "" : "s"} skipped`);
        break;
      }
      case "rename": {
        type = "rename";
        const listing = new Map<string, string[]>();
        for (const dir of new Set(current.map((p) => dirname(p)))) listing.set(dir, await readdir(dir));
        const infos = await Promise.all(
          current.map(async (p) => ({ path: p, isDirectory: (await lstat(p)).isDirectory() })),
        );
        const plan = planRenames(infos, step.rules, { listing });
        const ready = plan.filter((p) => p.status === "ok");
        const result = await relocateAll(ready.map((p) => ({ from: p.from, to: p.to })));
        const moved = new Map(result.done.map((r) => [r.from, r.to]));
        for (const path of current) {
          const to = moved.get(path);
          next.push(to ?? path);
          if (to) {
            const print = await fingerprint(to, { tree: true });
            if (print) items.push({ path: to, originalPath: path, fingerprint: print });
            const made = madeHere.get(path);
            if (made) {
              madeHere.delete(path);
              madeHere.set(to, print ?? made);
            }
          }
        }
        const problems = plan.filter((p) => p.status === "error").length + result.failed.length;
        if (problems > 0) notes.push(`${label}: ${problems} not renamed`);
        break;
      }
      case "compress": {
        type = "compress";
        const result = await compressItems(current, ctx.handlers, { signal: ctx.signal });
        if (result.status === "created") {
          const item = await produced(result.path);
          if (item) {
            items.push(item);
            madeHere.set(result.path, item.fingerprint);
          }
          current.forEach((p) => consumed.add(p));
          next.push(result.path);
        } else {
          next.push(...current);
        }
        break;
      }
      case "copy":
      case "move": {
        type = step.type;
        for (const path of current) {
          const result =
            step.type === "copy"
              ? await copyInto(path, step.destination, ctx.handlers)
              : await moveInto(path, step.destination, ctx.handlers);
          if (result.status !== "created") {
            next.push(path);
            continue;
          }
          const item = await produced(result.path);
          if (item) items.push(step.type === "move" ? { ...item, originalPath: path } : item);
          if (step.type === "move" && madeHere.has(path) && item) {
            madeHere.delete(path);
            madeHere.set(result.path, item.fingerprint);
          }
          next.push(result.path);
        }
        break;
      }
    }
    if (items.length > 0) records.push({ type, label: `${workflow.name}: ${label}`, items });
    current = next;
  }

  let removedIntermediates = 0;
  if (workflow.removeIntermediates) {
    for (const [path, print] of madeHere) {
      // Only files this run made, that a later step used, and that nobody changed since.
      if (consumed.has(path) && !current.includes(path) && (await compareWithDisk(path, print)) === "same") {
        await rm(path, { recursive: true, force: true });
        removedIntermediates += 1;
      }
    }
  }
  return { paths: current, records, notes, removedIntermediates };
}

const CONVERSION_IDS = new Set(WORKFLOW_CONVERSIONS.map((c) => c.id));

function validateRules(value: unknown): RenameRules | undefined {
  if (!isRecord(value)) return undefined;
  const r: RenameRules = { ...DEFAULT_RULES };
  for (const key of Object.keys(DEFAULT_RULES) as (keyof RenameRules)[]) {
    const v = value[key];
    if (v === undefined) continue;
    if (typeof v !== typeof DEFAULT_RULES[key]) return undefined;
    (r as unknown as Record<string, unknown>)[key] = v;
  }
  return r;
}

export function validateStep(value: unknown): WorkflowStep | undefined {
  if (!isRecord(value)) return undefined;
  switch (value.type) {
    case "convert": {
      if (typeof value.conversionId !== "string" || !CONVERSION_IDS.has(value.conversionId)) return undefined;
      const dim =
        typeof value.maxDimension === "number" && value.maxDimension >= 1 && value.maxDimension <= 20000
          ? Math.round(value.maxDimension)
          : undefined;
      return { type: "convert", conversionId: value.conversionId, ...(dim ? { maxDimension: dim } : {}) };
    }
    case "rename": {
      const rules = validateRules(value.rules);
      return rules ? { type: "rename", rules } : undefined;
    }
    case "compress":
      return { type: "compress" };
    case "copy":
    case "move":
      return typeof value.destination === "string" && isAbsolute(value.destination)
        ? { type: value.type, destination: value.destination }
        : undefined;
    default:
      return undefined;
  }
}

export function validateWorkflow(value: unknown): Workflow | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || !/^workflow-[a-f0-9-]{36}$/.test(value.id)) return undefined;
  if (typeof value.name !== "string" || !value.name.trim() || value.name.length > 60) return undefined;
  if (!Array.isArray(value.steps) || value.steps.length > MAX_STEPS) return undefined;
  const steps = value.steps.map(validateStep);
  if (steps.some((s) => s === undefined)) return undefined;
  return {
    id: value.id,
    name: value.name.trim(),
    steps: steps as WorkflowStep[],
    removeIntermediates: value.removeIntermediates !== false,
  };
}

export function newWorkflow(name: string): Workflow {
  return { id: `workflow-${randomUUID()}`, name, steps: [], removeIntermediates: true };
}

export const workflowsSpec: VersionedSpec<Workflow[]> = {
  key: "workflows",
  version: 1,
  fallback: () => [],
  validate: (data) =>
    Array.isArray(data)
      ? data
          .map(validateWorkflow)
          .filter((w): w is Workflow => w !== undefined)
          .slice(0, 100)
      : undefined,
};

export function createWorkflowStore(storage: KeyValueStore) {
  return createVersionedStore(storage, workflowsSpec);
}

/** Starter workflows offered when there are none. */
export function exampleWorkflows(): Workflow[] {
  return [
    {
      ...newWorkflow("Web-Ready Images"),
      steps: [
        { type: "convert", conversionId: "image:resize", maxDimension: 1600 },
        { type: "convert", conversionId: "image:jpg" },
        { type: "convert", conversionId: "image:strip-metadata" },
      ],
    },
    {
      ...newWorkflow("Share as Zip"),
      steps: [{ type: "compress" }],
    },
  ];
}
