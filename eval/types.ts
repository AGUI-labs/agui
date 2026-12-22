// The shape of an eval run on disk (eval/results/<run>/results.json), as eval/run.ts writes it and the tools that read it
// (render-results, analyze-arms, scan, behave) expect it. Types only: nothing here runs.

/** What one generator is asked to build. */
export type Task = { id: string; prompt: string };

/** A compiler diagnostic, as `agui build --json` reports it. */
export type Diagnostic = { code: string; message: string; pointer: string; severity?: string };

/** One task built by one generator (agui, html or htmljs). */
export type EvalResult = {
  task: string;
  gen: string;
  valid: boolean;
  firstTryValid: boolean;
  fixRounds: number;
  fenced: boolean;
  remainingErrors: string[];
  firstErrors: string[];
  warnings: string[];
  prompt: string;
  nodes: number;
  calls: number;
  firstOutTok: number;
  outTok: number;
  inTok: number;
  cost: number;
  ms: number;
  outBytes: number;
  modelError?: string;
};

/** The averages per generator. */
export type GenSummary = {
  tasks: number;
  firstTryValid: number;
  finalValid: number;
  avgFixRounds: number;
  avgCalls: number;
  avgFirstOutTok: number;
  avgTotalOutTok: number;
  avgCostUsd: number;
  avgSeconds: number;
  fencedOutputs: number;
  modelErrors: number;
  withWarnings: number;
};

/** results.json */
export type EvalRun = {
  model: string;
  runId: string;
  maxFix: number;
  promptArm: string;
  registry: string;
  tasksFile: string;
  summary: Record<string, GenSummary>;
  results: EvalResult[];
};
