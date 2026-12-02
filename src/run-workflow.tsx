import { useMemo } from "react";
import { SelectionGate } from "./components/SelectionGate";
import { WorkflowList } from "./components/WorkflowList";
import { getPrefs } from "./lib/prefs";

export default function Command() {
  const prefs = useMemo(getPrefs, []);
  return <SelectionGate>{(paths) => <WorkflowList prefs={prefs} paths={paths} />}</SelectionGate>;
}
