import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StepForm } from "../../extension/src/components/WorkflowEditor";
import { validateStep } from "../../extension/src/lib/workflows/engine";
import { MAX_CREATE_CONTENT, type WorkflowStep } from "../../extension/src/lib/workflows/types";

const ui = vi.hoisted(() => ({ submit: undefined as undefined | ((v: unknown) => Promise<void>) }));
vi.mock("@raycast/api", async (original) => {
  const api = await original<Record<string, unknown>>();
  const SubmitForm = (props: { onSubmit: typeof ui.submit }) => {
    ui.submit = props.onSubmit;
    return null;
  };
  const swap = (from: unknown, key: string, value: unknown) =>
    new Proxy(from as object, { get: (t, k) => (k === key ? value : Reflect.get(t, k)) });
  const Form = Object.assign(
    (props: { actions?: ReactNode; children?: ReactNode }) =>
      createElement(Fragment, null, props.actions, props.children),
    { Description: api.Detail, Separator: api.Detail, Checkbox: api.Detail, TextField: api.Detail },
    { TextArea: api.Detail, Dropdown: api.List },
  );
  return { ...api, Form, Action: swap(api.Action, "SubmitForm", SubmitForm) };
});

/** Opens the form on a step, submits these values, and returns what it saved. */
async function save(initial: WorkflowStep, values: Record<string, unknown>): Promise<WorkflowStep[]> {
  const saved: WorkflowStep[] = [];
  renderToStaticMarkup(createElement(StepForm, { initial, onSubmit: async (s) => void saved.push(s) }));
  if (!ui.submit) throw new Error("The form has no submit action");
  await ui.submit(values);
  return saved;
}

/** What the editor saves has to pass validation, or the whole workflow is gone the next time it's loaded. */
describe("the step editor only saves steps that load again", () => {
  beforeEach(() => {
    ui.submit = undefined;
  });
  const file: WorkflowStep = { type: "createFile", name: "a.md" };

  it("saves content at the limit and refuses more", async () => {
    const at = "x".repeat(MAX_CREATE_CONTENT);
    expect(await save(file, { fileName: "a.md", fileContent: at })).toEqual([{ ...file, content: at }]);
    expect(await save(file, { fileName: "a.md", fileContent: `${at}x` })).toEqual([]);
  });

  it("saves a clipboard step without leftover text", async () => {
    const clip: WorkflowStep = { ...file, from: "clipboard" };
    expect(await save(clip, { fileName: "a.md", fileContent: "typed before" })).toEqual([clip]);
  });

  const long = `/${"x".repeat(600)}`;
  it.each<[string, WorkflowStep, Record<string, unknown>]>([
    ["sync", { type: "sync", destination: "/d", mode: "update" }, { destination: long }],
    ["copy", { type: "copy", destination: "/d" }, { destination: long }],
    ["move", { type: "move", destination: "/d" }, { destination: long }],
    ["file name", file, { fileName: "x".repeat(201) }],
    ["organize", { type: "organize", ruleId: "r" }, { ruleId: "r".repeat(80) }],
  ])("refuses a %s value that's too long", async (_, initial, values) => {
    expect(await save(initial, values)).toEqual([]);
  });

  it.each<[WorkflowStep, Record<string, unknown>]>([
    [
      { type: "sync", destination: "/d", mode: "update" },
      { destination: "~/Backups", syncMode: "mirror" },
    ],
    [{ type: "copy", destination: "/d" }, { destination: "~/Out" }],
    [{ type: "compress" }, { archiveName: "Photos" }],
    [
      { type: "organize", ruleId: "r" },
      { ruleId: "preset-by-type", onError: "retry" },
    ],
    [{ type: "copyPaths", format: "path" }, { format: "name" }],
    [{ type: "checksum" }, {}],
    [{ type: "trash" }, {}],
  ])("saves $type as it will be loaded", async (initial, values) => {
    const [step] = await save(initial, values);
    expect(step).toBeDefined();
    expect(validateStep(JSON.parse(JSON.stringify(step)))).toEqual(step);
  });
});
