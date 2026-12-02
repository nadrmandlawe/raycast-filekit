import type { RenameRules } from "../rename/plan";

export type WorkflowStep =
  | { type: "convert"; conversionId: string; maxDimension?: number }
  | { type: "rename"; rules: RenameRules }
  | { type: "compress" }
  | { type: "copy"; destination: string }
  | { type: "move"; destination: string };

export interface Workflow {
  id: string;
  name: string;
  steps: WorkflowStep[];
  /** Remove files made by one step and consumed by a later convert or compress step. */
  removeIntermediates: boolean;
}

export const MAX_STEPS = 20;
