import { destinationsSpec, type FavoriteFolder } from "../destinations";
import { FileKitError } from "../errors";
import { validateScaffold } from "../scaffold/engine";
import type { Scaffold } from "../scaffold/types";
import { hasDangerousKey, isRecord } from "../storage/versioned";
import { validateTemplate } from "../templates/custom";
import type { FileTemplate } from "../templates/types";
import { type TypeUsage, typeUsageSpec } from "../templates/usage";
import { validateWorkflow } from "../workflows/engine";
import type { Workflow } from "../workflows/types";
import { validateRule } from "../organize/rules";
import type { OrganizeRule } from "../organize/types";

export const BUNDLE_LIMIT_BYTES = 10 * 1024 * 1024;

export interface SettingsBundle {
  app: "filekit";
  format: 1;
  exportedAt: string;
  templates: FileTemplate[];
  scaffolds: Scaffold[];
  workflows: Workflow[];
  favoriteFolders: FavoriteFolder[];
  typeUsage: TypeUsage;
  organizeRules: OrganizeRule[];
}

export type BundleParts = Omit<SettingsBundle, "app" | "format" | "exportedAt">;

export function serializeBundle(parts: BundleParts, now: Date = new Date()): string {
  const bundle: SettingsBundle = { app: "filekit", format: 1, exportedAt: now.toISOString(), ...parts };
  return `${JSON.stringify(bundle, null, 2)}\n`;
}

export interface ParsedBundle {
  parts: BundleParts;
  /** Entries that were dropped because they were invalid. */
  dropped: number;
}

function keep<T>(values: unknown, validate: (v: unknown) => T | undefined): { items: T[]; dropped: number } {
  if (!Array.isArray(values)) return { items: [], dropped: 0 };
  const items = values.map(validate).filter((v): v is T => v !== undefined);
  return { items, dropped: values.length - items.length };
}

/** Parses an exported file. Every entry is validated the same way stored data is; bad entries are dropped. */
export function parseBundle(text: string): ParsedBundle {
  if (Buffer.byteLength(text) > BUNDLE_LIMIT_BYTES) {
    throw new FileKitError("too-large", "The settings file is larger than 10 MB");
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new FileKitError("not-supported", "This isn't a FileKit settings file", "It isn't valid JSON.");
  }
  if (!isRecord(raw) || (raw.app !== "filekit" && raw.app !== "file-kit") || raw.format !== 1) {
    throw new FileKitError("not-supported", "This isn't a FileKit settings file");
  }
  if (hasDangerousKey(raw)) {
    throw new FileKitError("not-supported", "The settings file contains unsafe keys");
  }
  const templates = keep(raw.templates, validateTemplate);
  const scaffolds = keep(raw.scaffolds, validateScaffold);
  const workflows = keep(raw.workflows, validateWorkflow);
  const rules = keep(raw.organizeRules, validateRule);
  const favorites = destinationsSpec.validate({ favorites: raw.favoriteFolders, recents: [] })?.favorites ?? [];
  const usage = typeUsageSpec.validate(raw.typeUsage) ?? typeUsageSpec.fallback();
  const favoritesDropped = Array.isArray(raw.favoriteFolders) ? raw.favoriteFolders.length - favorites.length : 0;
  return {
    parts: {
      templates: templates.items,
      scaffolds: scaffolds.items,
      workflows: workflows.items,
      favoriteFolders: favorites,
      typeUsage: usage,
      organizeRules: rules.items,
    },
    dropped: templates.dropped + scaffolds.dropped + workflows.dropped + favoritesDropped + rules.dropped,
  };
}

export type ImportMode = "merge" | "replace";

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const byId = new Map(current.map((x) => [x.id, x]));
  for (const item of incoming) byId.set(item.id, item);
  return [...byId.values()];
}

/** Merge keeps what you have and adds or updates incoming entries by id; replace swaps everything. */
export function combine(current: BundleParts, incoming: BundleParts, mode: ImportMode): BundleParts {
  if (mode === "replace") return incoming;
  const favorites = new Map(current.favoriteFolders.map((f) => [f.path, f]));
  for (const f of incoming.favoriteFolders) favorites.set(f.path, f);
  return {
    templates: mergeById(current.templates, incoming.templates),
    scaffolds: mergeById(current.scaffolds, incoming.scaffolds),
    workflows: mergeById(current.workflows, incoming.workflows),
    organizeRules: mergeById(current.organizeRules, incoming.organizeRules),
    favoriteFolders: [...favorites.values()],
    typeUsage: {
      favorites: [...new Set([...current.typeUsage.favorites, ...incoming.typeUsage.favorites])],
      recents: current.typeUsage.recents,
      ...((current.typeUsage.defaultType ?? incoming.typeUsage.defaultType)
        ? { defaultType: current.typeUsage.defaultType ?? incoming.typeUsage.defaultType }
        : {}),
    },
  };
}

export function bundleSummary(parts: BundleParts): string {
  const n = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
  return [
    n(parts.templates.length, "file template"),
    n(parts.scaffolds.length, "project template"),
    n(parts.workflows.length, "workflow"),
    n(parts.organizeRules.length, "organize rule"),
    n(parts.favoriteFolders.length, "favorite folder"),
  ].join(", ");
}
