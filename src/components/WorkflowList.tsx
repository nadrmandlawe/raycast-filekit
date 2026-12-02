import { Action, ActionPanel, Alert, confirmAlert, Icon, Keyboard, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { runWorkflowOnSelection } from "../lib/actions/workflow-flows";
import { showFailure } from "../lib/feedback";
import { getSelection } from "../lib/finder/selection";
import type { Preferences } from "../lib/prefs";
import { raycastStorage } from "../lib/storage/kv";
import { createWorkflowStore, describeStep, exampleWorkflows, newWorkflow } from "../lib/workflows/engine";
import type { Workflow } from "../lib/workflows/types";
import { WorkflowEditor } from "./WorkflowEditor";

/** Lists saved workflows. With `paths`, ↵ runs on them; otherwise ↵ runs on the current Finder selection. */
export function WorkflowList({ prefs, paths, manage }: { prefs: Preferences; paths?: string[]; manage?: boolean }) {
  const store = createWorkflowStore(raycastStorage);
  const { data, isLoading, revalidate, mutate } = usePromise(() => store.read());
  const workflows = data ?? [];

  async function run(w: Workflow) {
    try {
      await runWorkflowOnSelection(paths ?? (await getSelection()), w, prefs);
    } catch (error) {
      await showFailure(error);
    }
  }

  async function create() {
    const w = newWorkflow(`Workflow ${workflows.length + 1}`);
    await mutate(store.update((list) => [...list, w]));
    return w;
  }

  const createAction = (
    <Action.Push
      title="New Workflow"
      icon={Icon.Plus}
      shortcut={Keyboard.Shortcut.Common.New}
      target={<CreateAndEdit create={create} onChange={revalidate} />}
    />
  );
  const examplesAction = (
    <Action
      title="Add Example Workflows"
      icon={Icon.Wand}
      onAction={() => mutate(store.update((list) => [...list, ...exampleWorkflows()]))}
    />
  );

  return (
    <List
      isLoading={isLoading}
      navigationTitle={manage ? "Workflows" : "Run Workflow"}
      isShowingDetail={workflows.length > 0}
    >
      <List.EmptyView
        icon={Icon.List}
        title="No workflows yet"
        description="A workflow chains steps such as resize → remove metadata → zip → move. Press ↵ to start with examples."
        actions={
          <ActionPanel>
            {examplesAction}
            {createAction}
          </ActionPanel>
        }
      />
      {workflows.map((w) => (
        <List.Item
          key={w.id}
          title={w.name}
          icon={Icon.List}
          accessories={[{ text: `${w.steps.length} step${w.steps.length === 1 ? "" : "s"}` }]}
          detail={
            <List.Item.Detail
              markdown={
                w.steps.length ? w.steps.map((s, i) => `${i + 1}. ${describeStep(s)}`).join("\n") : "_No steps yet._"
              }
            />
          }
          actions={
            <ActionPanel>
              {manage ? (
                <>
                  <Action.Push
                    title="Edit Steps"
                    icon={Icon.Pencil}
                    target={<WorkflowEditor id={w.id} onChange={revalidate} />}
                  />
                  <Action
                    title="Run on Finder Selection"
                    icon={Icon.Play}
                    shortcut={Keyboard.Shortcut.Common.Refresh}
                    onAction={() => run(w)}
                  />
                </>
              ) : (
                <>
                  <Action title={`Run ${w.name}`} icon={Icon.Play} onAction={() => run(w)} />
                  <Action.Push
                    title="Edit Steps"
                    icon={Icon.Pencil}
                    shortcut={Keyboard.Shortcut.Common.Edit}
                    target={<WorkflowEditor id={w.id} onChange={revalidate} />}
                  />
                </>
              )}
              {createAction}
              <Action
                title="Duplicate"
                icon={Icon.Duplicate}
                shortcut={Keyboard.Shortcut.Common.Duplicate}
                onAction={() =>
                  mutate(
                    store.update((list) => [
                      ...list,
                      {
                        ...w,
                        ...newWorkflow(`${w.name} Copy`),
                        steps: w.steps,
                        removeIntermediates: w.removeIntermediates,
                      },
                    ]),
                  )
                }
              />
              <Action
                title="Delete"
                icon={Icon.Trash}
                style={Action.Style.Destructive}
                shortcut={Keyboard.Shortcut.Common.Remove}
                onAction={async () => {
                  if (
                    await confirmAlert({
                      title: `Delete “${w.name}”?`,
                      primaryAction: { title: "Delete", style: Alert.ActionStyle.Destructive },
                    })
                  ) {
                    await mutate(store.update((list) => list.filter((x) => x.id !== w.id)));
                  }
                }}
              />
              {examplesAction}
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

function CreateAndEdit({ create, onChange }: { create: () => Promise<Workflow>; onChange: () => void }) {
  const { data } = usePromise(create);
  return data ? <WorkflowEditor id={data.id} onChange={onChange} /> : <List isLoading />;
}
