import { createDestinationsStore } from "../destinations";
import { createScaffoldStore } from "../scaffold/engine";
import { raycastStorage } from "../storage/kv";
import { createUserTemplateStore } from "../templates/custom";
import { createTypeUsageStore } from "../templates/usage";
import { createWorkflowStore } from "../workflows/engine";
import type { BundleParts } from "./bundle";
import { createRuleStore } from "../organize/rules";

export async function readAllSettings(): Promise<BundleParts> {
  const [templates, scaffolds, workflows, destinations, typeUsage, organizeRules] = await Promise.all([
    createUserTemplateStore(raycastStorage).read(),
    createScaffoldStore(raycastStorage).read(),
    createWorkflowStore(raycastStorage).read(),
    createDestinationsStore(raycastStorage).read(),
    createTypeUsageStore(raycastStorage).read(),
    createRuleStore(raycastStorage).read(),
  ]);
  return { templates, scaffolds, workflows, favoriteFolders: destinations.favorites, typeUsage, organizeRules };
}

export async function writeAllSettings(parts: BundleParts): Promise<void> {
  await createUserTemplateStore(raycastStorage).write(parts.templates);
  await createScaffoldStore(raycastStorage).write(parts.scaffolds);
  await createWorkflowStore(raycastStorage).write(parts.workflows);
  await createDestinationsStore(raycastStorage).update((d) => ({ ...d, favorites: parts.favoriteFolders }));
  await createTypeUsageStore(raycastStorage).write(parts.typeUsage);
  await createRuleStore(raycastStorage).write(parts.organizeRules);
}
