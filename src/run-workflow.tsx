import { Detail, type LaunchProps } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useMemo } from "react";
import { SelectionGate } from "./components/SelectionGate";
import { WorkflowList } from "./components/WorkflowList";
import { RunWorkflowView } from "./components/workflows/RunWorkflowView";
import { getPrefs } from "./lib/prefs";
import { raycastStorage } from "./lib/storage/kv";
import { createWorkflowStore } from "./lib/workflows/engine";

/** Pick a workflow, or (from a deeplink or quicklink) run one directly on the Finder selection. */
export default function Command(props: LaunchProps<{ launchContext?: { workflowId?: string } }>) {
  const prefs = useMemo(getPrefs, []);
  const id = props.launchContext?.workflowId;
  const { data, isLoading } = usePromise(
    async (wid?: string) =>
      wid ? (await createWorkflowStore(raycastStorage).read()).find((w) => w.id === wid) : undefined,
    [id],
  );
  if (id) {
    if (isLoading) return <Detail isLoading />;
    if (!data)
      return (
        <Detail
          markdown={
            "# Workflow not found\n\nIt may have been deleted. Open **Manage Workflows** to see your workflows."
          }
        />
      );
    return <SelectionGate>{(paths) => <RunWorkflowView paths={paths} workflow={data} prefs={prefs} />}</SelectionGate>;
  }
  return <SelectionGate>{(paths) => <WorkflowList prefs={prefs} paths={paths} />}</SelectionGate>;
}
