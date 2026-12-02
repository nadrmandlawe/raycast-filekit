import { showHUD, showToast, Toast } from "@raycast/api";
import { conflictHandlers } from "../create-flow";
import { FileKitError } from "../errors";
import type { Preferences } from "../prefs";
import { describeStep, runWorkflow } from "../workflows/engine";
import type { Workflow } from "../workflows/types";
import { capabilities } from "./convert-flows";
import { plural, recordOperation } from "./flows";

export async function runWorkflowOnSelection(paths: string[], workflow: Workflow, prefs: Preferences) {
  if (workflow.steps.length === 0) {
    throw new FileKitError("not-supported", `“${workflow.name}” has no steps yet`);
  }
  const controller = new AbortController();
  const toast = await showToast({
    style: Toast.Style.Animated,
    title: `${workflow.name}…`,
    primaryAction: { title: "Cancel", onAction: () => controller.abort() },
  });
  try {
    const result = await runWorkflow(paths, workflow, {
      caps: await capabilities(prefs),
      handlers: conflictHandlers(prefs),
      quality: prefs.quality,
      signal: controller.signal,
      onStep: (i, step) => {
        toast.message = `Step ${i + 1} of ${workflow.steps.length}: ${describeStep(step)}`;
      },
    });
    for (const record of result.records) {
      await recordOperation(prefs, record.type, record.label, record.items);
    }
    await toast.hide();
    let title = `${workflow.name}: ${plural(result.paths.length, "result")}`;
    if (result.removedIntermediates > 0)
      title += `, ${plural(result.removedIntermediates, "intermediate file")} removed`;
    if (result.notes.length > 0) title += ` (${result.notes[0]})`;
    await showHUD(title);
  } catch (error) {
    await toast.hide();
    throw error;
  }
}
