import { Action, ActionPanel, Form, Icon, Keyboard, List, useNavigation } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useState } from "react";
import type { CaseMode } from "../lib/rename/plan";
import { DEFAULT_RULES } from "../lib/rename/plan";
import { raycastStorage } from "../lib/storage/kv";
import { WORKFLOW_CONVERSIONS } from "../lib/workflows/catalog";
import { createWorkflowStore, describeStep } from "../lib/workflows/engine";
import { MAX_STEPS, type Workflow, type WorkflowStep } from "../lib/workflows/types";

const store = () => createWorkflowStore(raycastStorage);

async function saveWorkflow(workflow: Workflow) {
  await store().update((list) =>
    list.some((w) => w.id === workflow.id)
      ? list.map((w) => (w.id === workflow.id ? workflow : w))
      : [...list, workflow],
  );
}

type StepType = WorkflowStep["type"];

export function StepForm({
  initial,
  onSubmit,
}: {
  initial?: WorkflowStep;
  onSubmit: (step: WorkflowStep) => Promise<void>;
}) {
  const { pop } = useNavigation();
  const [type, setType] = useState<StepType>(initial?.type ?? "convert");
  const [conversion, setConversion] = useState(initial?.type === "convert" ? initial.conversionId : "image:resize");
  const [error, setError] = useState<string | undefined>();
  const rules = initial?.type === "rename" ? initial.rules : DEFAULT_RULES;

  async function submit(v: Record<string, string | boolean | string[]>) {
    let step: WorkflowStep;
    switch (type) {
      case "convert": {
        const size = Number.parseInt(String(v.maxDimension ?? "1600"), 10);
        if (conversion === "image:resize" && (!Number.isFinite(size) || size < 1 || size > 20000)) {
          setError("Enter a size from 1 to 20000");
          return;
        }
        step = {
          type: "convert",
          conversionId: conversion,
          ...(conversion === "image:resize" ? { maxDimension: size } : {}),
        };
        break;
      }
      case "rename":
        step = {
          type: "rename",
          rules: {
            ...DEFAULT_RULES,
            find: String(v.find ?? ""),
            replace: String(v.replace ?? ""),
            useRegex: Boolean(v.useRegex),
            template: String(v.template || "{name}"),
            start: Number.parseInt(String(v.start ?? "1"), 10) || 1,
            pad: Math.min(10, Math.max(1, Number.parseInt(String(v.pad ?? "1"), 10) || 1)),
            caseMode: String(v.caseMode ?? "keep") as CaseMode,
            prefix: String(v.prefix ?? ""),
            suffix: String(v.suffix ?? ""),
          },
        };
        break;
      case "copy":
      case "move": {
        const dest = (v.destination as string[] | undefined)?.[0];
        if (!dest) {
          setError("Choose a folder");
          return;
        }
        step = { type, destination: dest };
        break;
      }
      default:
        step = { type: "compress" };
    }
    await onSubmit(step);
    pop();
  }

  return (
    <Form
      navigationTitle={initial ? "Edit Step" : "Add Step"}
      actions={
        <ActionPanel>
          <Action.SubmitForm title={initial ? "Save Step" : "Add Step"} icon={Icon.Check} onSubmit={submit} />
        </ActionPanel>
      }
    >
      <Form.Dropdown id="type" title="Step" value={type} onChange={(t) => setType(t as StepType)}>
        <Form.Dropdown.Item value="convert" title="Convert or Process" icon={Icon.Switch} />
        <Form.Dropdown.Item value="rename" title="Rename" icon={Icon.Pencil} />
        <Form.Dropdown.Item value="compress" title="Compress to Zip" icon={Icon.Box} />
        <Form.Dropdown.Item value="copy" title="Copy to Folder" icon={Icon.CopyClipboard} />
        <Form.Dropdown.Item value="move" title="Move to Folder" icon={Icon.ArrowRight} />
      </Form.Dropdown>
      {type === "convert" && (
        <>
          <Form.Dropdown id="conversion" title="Conversion" value={conversion} onChange={setConversion}>
            {WORKFLOW_CONVERSIONS.map((c) => (
              <Form.Dropdown.Item key={c.id} value={c.id} title={c.label} />
            ))}
          </Form.Dropdown>
          {conversion === "image:resize" && (
            <Form.TextField
              id="maxDimension"
              title="Longest Side (px)"
              defaultValue={String(initial?.type === "convert" ? (initial.maxDimension ?? 1600) : 1600)}
              error={error}
              onChange={() => setError(undefined)}
            />
          )}
          <Form.Description text="Files this conversion doesn't apply to pass on to the next step unchanged." />
        </>
      )}
      {type === "rename" && (
        <>
          <Form.TextField id="find" title="Find" defaultValue={rules.find} />
          <Form.TextField id="replace" title="Replace With" defaultValue={rules.replace} />
          <Form.Checkbox id="useRegex" label="Regular expression" defaultValue={rules.useRegex} />
          <Form.TextField
            id="template"
            title="Name Template"
            defaultValue={rules.template}
            info="{name} {n} {date} {parent} {ext}"
          />
          <Form.TextField id="start" title="Counter Start" defaultValue={String(rules.start)} />
          <Form.TextField id="pad" title="Counter Digits" defaultValue={String(rules.pad)} />
          <Form.Dropdown id="caseMode" title="Case" defaultValue={rules.caseMode}>
            {["keep", "lower", "upper", "title", "sentence", "kebab", "snake", "camel"].map((c) => (
              <Form.Dropdown.Item key={c} value={c} title={c} />
            ))}
          </Form.Dropdown>
          <Form.TextField id="prefix" title="Prefix" defaultValue={rules.prefix} />
          <Form.TextField id="suffix" title="Suffix" defaultValue={rules.suffix} />
        </>
      )}
      {(type === "copy" || type === "move") && (
        <Form.FilePicker
          id="destination"
          title="Folder"
          allowMultipleSelection={false}
          canChooseDirectories
          canChooseFiles={false}
          defaultValue={
            initial && (initial.type === "copy" || initial.type === "move") ? [initial.destination] : undefined
          }
          error={error}
          onChange={() => setError(undefined)}
        />
      )}
    </Form>
  );
}

function WorkflowSettingsForm({ workflow, onSave }: { workflow: Workflow; onSave: (w: Workflow) => Promise<void> }) {
  const { pop } = useNavigation();
  return (
    <Form
      navigationTitle="Workflow Settings"
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Save"
            onSubmit={async (v: { name: string; removeIntermediates: boolean }) => {
              await onSave({
                ...workflow,
                name: v.name.trim() || workflow.name,
                removeIntermediates: v.removeIntermediates,
              });
              pop();
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextField id="name" title="Name" defaultValue={workflow.name} />
      <Form.Checkbox
        id="removeIntermediates"
        label="Remove in-between files"
        defaultValue={workflow.removeIntermediates}
        info="Files made by one step and used by a later step are removed at the end, if nothing changed them."
      />
    </Form>
  );
}

export function WorkflowEditor({ id, onChange }: { id: string; onChange?: () => void }) {
  const { data, isLoading, mutate } = usePromise(
    async (wid: string) => (await store().read()).find((w) => w.id === wid),
    [id],
  );
  if (!data) {
    return <List isLoading={isLoading} />;
  }
  const workflow = data;
  const update = async (next: Workflow) => {
    await mutate(saveWorkflow(next).then(() => next));
    onChange?.();
  };
  const setSteps = (steps: WorkflowStep[]) => update({ ...workflow, steps });
  const move = (i: number, delta: number) => {
    const steps = [...workflow.steps];
    [steps[i], steps[i + delta]] = [steps[i + delta], steps[i]];
    return setSteps(steps);
  };

  const common = (
    <>
      {workflow.steps.length < MAX_STEPS && (
        <Action.Push
          title="Add Step"
          icon={Icon.Plus}
          shortcut={Keyboard.Shortcut.Common.New}
          target={<StepForm onSubmit={(s) => setSteps([...workflow.steps, s])} />}
        />
      )}
      <Action.Push
        title="Workflow Settings"
        icon={Icon.Gear}
        shortcut={{ modifiers: ["cmd", "shift"], key: "," }}
        target={<WorkflowSettingsForm workflow={workflow} onSave={update} />}
      />
    </>
  );

  return (
    <List isLoading={isLoading} navigationTitle={workflow.name} actions={<ActionPanel>{common}</ActionPanel>}>
      <List.EmptyView
        icon={Icon.List}
        title="No steps yet"
        description="Press ↵ to add the first step."
        actions={<ActionPanel>{common}</ActionPanel>}
      />
      {workflow.steps.map((step, i) => (
        <List.Item
          key={`${i}-${step.type}`}
          title={`${i + 1}. ${describeStep(step)}`}
          icon={Icon.ChevronRight}
          actions={
            <ActionPanel>
              <Action.Push
                title="Edit Step"
                icon={Icon.Pencil}
                target={
                  <StepForm
                    initial={step}
                    onSubmit={(s) => setSteps(workflow.steps.map((x, j) => (j === i ? s : x)))}
                  />
                }
              />
              {common}
              {i > 0 && (
                <Action
                  title="Move Earlier"
                  icon={Icon.ArrowUp}
                  shortcut={{ modifiers: ["cmd", "opt"], key: "arrowUp" }}
                  onAction={() => move(i, -1)}
                />
              )}
              {i < workflow.steps.length - 1 && (
                <Action
                  title="Move Later"
                  icon={Icon.ArrowDown}
                  shortcut={{ modifiers: ["cmd", "opt"], key: "arrowDown" }}
                  onAction={() => move(i, 1)}
                />
              )}
              <Action
                title="Remove Step"
                icon={Icon.Trash}
                style={Action.Style.Destructive}
                shortcut={Keyboard.Shortcut.Common.Remove}
                onAction={() => setSteps(workflow.steps.filter((_, j) => j !== i))}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
