import { basename, dirname, join } from "node:path";
import { splitName } from "../filesystem/names";
import { validateFileName } from "../validation/filename";

export type CaseMode = "keep" | "lower" | "upper" | "title" | "sentence" | "kebab" | "snake" | "camel";
export type ExtensionMode = "keep" | "lower" | "change" | "remove";

export interface RenameRules {
  find: string;
  replace: string;
  useRegex: boolean;
  caseSensitive: boolean;
  /** Template for the whole base name. Tokens: {name} {n} {date} {parent} {ext}. "{name}" keeps it. */
  template: string;
  start: number;
  step: number;
  pad: number;
  caseMode: CaseMode;
  prefix: string;
  suffix: string;
  extensionMode: ExtensionMode;
  newExtension: string;
}

export const DEFAULT_RULES: RenameRules = {
  find: "",
  replace: "",
  useRegex: false,
  caseSensitive: false,
  template: "{name}",
  start: 1,
  step: 1,
  pad: 1,
  caseMode: "keep",
  prefix: "",
  suffix: "",
  extensionMode: "keep",
  newExtension: "",
};

export interface RenameItem {
  path: string;
  isDirectory: boolean;
}

export type PlanStatus = "ok" | "unchanged" | "error";

export interface PlanEntry {
  from: string;
  to: string;
  oldName: string;
  newName: string;
  status: PlanStatus;
  reason?: string;
}

export interface PlanContext {
  /** Names currently in each affected folder. */
  listing: Map<string, string[]>;
  now?: Date;
}

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_\-.]+/)
    .filter(Boolean);
}

export function applyCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case "keep":
      return text;
    case "lower":
      return text.toLowerCase();
    case "upper":
      return text.toUpperCase();
    case "title":
      return text
        .toLowerCase()
        .replace(/(^|[\s_\-(])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
    case "sentence": {
      const lower = text.toLowerCase();
      return lower.replace(/\p{L}/u, (ch) => ch.toUpperCase());
    }
    case "kebab":
      return words(text).join("-").toLowerCase();
    case "snake":
      return words(text).join("_").toLowerCase();
    case "camel":
      return words(text)
        .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
        .join("");
  }
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Builds the find pattern, or throws with a readable message for an invalid regex. */
export function buildPattern(rules: RenameRules): RegExp | undefined {
  if (!rules.find) {
    return undefined;
  }
  const source = rules.useRegex ? rules.find : escapeRegex(rules.find);
  try {
    return new RegExp(source, rules.caseSensitive ? "gu" : "giu");
  } catch (error) {
    throw new Error(`Invalid pattern: ${(error as Error).message}`);
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function newNameFor(
  item: RenameItem,
  index: number,
  rules: RenameRules,
  pattern: RegExp | undefined,
  now: Date,
): string {
  const name = basename(item.path);
  const { base, ext } = item.isDirectory ? { base: name, ext: "" } : splitName(name);
  let next = pattern ? base.replace(pattern, rules.replace) : base;
  const n = rules.start + index * rules.step;
  const date = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  next = rules.template.replace(/\{(name|n|date|parent|ext)\}/g, (_, token: string) => {
    switch (token) {
      case "name":
        return next;
      case "n":
        return String(n).padStart(Math.max(1, rules.pad), "0");
      case "date":
        return date;
      case "parent":
        return basename(dirname(item.path));
      default:
        return ext.slice(1);
    }
  });
  next = `${rules.prefix}${applyCase(next, rules.caseMode)}${rules.suffix}`;

  let newExt = ext;
  if (!item.isDirectory) {
    switch (rules.extensionMode) {
      case "lower":
        newExt = ext.toLowerCase();
        break;
      case "remove":
        newExt = "";
        break;
      case "change": {
        const clean = rules.newExtension.trim().replace(/^\.+/, "");
        newExt = clean ? `.${clean}` : "";
        break;
      }
    }
  }
  return `${next}${newExt}`;
}

/**
 * Plans a batch rename. Targets are checked case-insensitively (APFS default) against each other
 * and against items already in the folder that aren't part of this batch.
 */
export function planRenames(items: RenameItem[], rules: RenameRules, context: PlanContext): PlanEntry[] {
  const now = context.now ?? new Date();
  let pattern: RegExp | undefined;
  let patternError: string | undefined;
  try {
    pattern = buildPattern(rules);
  } catch (error) {
    patternError = (error as Error).message;
  }

  const entries: PlanEntry[] = items.map((item, index) => {
    const oldName = basename(item.path);
    if (patternError) {
      return { from: item.path, to: item.path, oldName, newName: oldName, status: "error", reason: patternError };
    }
    const raw = newNameFor(item, index, rules, pattern, now);
    const check = validateFileName(raw);
    if (!check.ok) {
      return { from: item.path, to: item.path, oldName, newName: raw, status: "error", reason: check.reason };
    }
    const to = join(dirname(item.path), check.name);
    return { from: item.path, to, oldName, newName: check.name, status: check.name === oldName ? "unchanged" : "ok" };
  });

  const sources = new Set(items.map((i) => i.path.toLowerCase()));
  const targetCount = new Map<string, number>();
  for (const e of entries) {
    if (e.status !== "error") {
      const key = e.to.toLowerCase();
      targetCount.set(key, (targetCount.get(key) ?? 0) + 1);
    }
  }
  for (const e of entries) {
    if (e.status !== "ok") {
      continue;
    }
    const key = e.to.toLowerCase();
    if ((targetCount.get(key) ?? 0) > 1) {
      e.status = "error";
      e.reason = "Another item gets the same name";
      continue;
    }
    const sameFileCaseOnly = key === e.from.toLowerCase();
    const taken = (context.listing.get(dirname(e.from)) ?? []).some((n) => n.toLowerCase() === e.newName.toLowerCase());
    if (taken && !sameFileCaseOnly && !sources.has(key)) {
      e.status = "error";
      e.reason = `“${e.newName}” already exists`;
    }
  }
  return entries;
}

export function summarizePlan(entries: PlanEntry[]) {
  return {
    ok: entries.filter((e) => e.status === "ok").length,
    unchanged: entries.filter((e) => e.status === "unchanged").length,
    errors: entries.filter((e) => e.status === "error").length,
  };
}
