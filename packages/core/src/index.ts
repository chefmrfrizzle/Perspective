import { createHash } from "node:crypto";
import type { ClaimStatus, ReconciliationState, RunReceipt } from "../../contracts/src/index.js";
import { SCHEMA_VERSION, CLAIM_STATUSES } from "../../contracts/src/index.js";

export const RUN_STATES = ["INTAKE", "INTENT_COMPILE", "INTENT_GATE", "PERSPECTIVE_EXECUTE", "CLAIM_NORMALIZE", "EVIDENCE_VALIDATE", "RECONCILE", "EVALUATE", "RELEASE_GATE", "RECEIPT", "COMPLETE", "STOPPED"] as const;
export type RunState = (typeof RUN_STATES)[number];

const transitions: Record<RunState, readonly RunState[]> = {
  INTAKE: ["INTENT_COMPILE", "STOPPED"],
  INTENT_COMPILE: ["INTENT_GATE", "STOPPED"],
  INTENT_GATE: ["PERSPECTIVE_EXECUTE", "RECEIPT", "STOPPED"],
  PERSPECTIVE_EXECUTE: ["CLAIM_NORMALIZE", "STOPPED"],
  CLAIM_NORMALIZE: ["EVIDENCE_VALIDATE", "STOPPED"],
  EVIDENCE_VALIDATE: ["RECONCILE", "STOPPED"],
  RECONCILE: ["EVALUATE", "STOPPED"],
  EVALUATE: ["RELEASE_GATE", "STOPPED"],
  RELEASE_GATE: ["RECEIPT", "STOPPED"],
  RECEIPT: ["COMPLETE", "STOPPED"],
  COMPLETE: [],
  STOPPED: [],
};

const stable = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`).join(",")}}`;
  return JSON.stringify(value);
};

export const sha256 = (value: unknown): string => `sha256:${createHash("sha256").update(typeof value === "string" ? value : stable(value)).digest("hex")}`;

export interface RunEvent {
  eventId: string;
  sequence: number;
  runId: string;
  kind: "RUN_STARTED" | "STATE_TRANSITION" | "BUDGET_CONSUMED" | "RUN_INTERRUPTED" | "RUN_COMPLETED";
  at: string;
  previousHash: string | null;
  payload: Record<string, unknown>;
  hash: string;
}

export class EventLog {
  readonly #events: RunEvent[] = [];
  constructor(readonly runId: string, private readonly now: () => string = () => new Date().toISOString()) {}

  append(kind: RunEvent["kind"], payload: Record<string, unknown> = {}): RunEvent {
    const sequence = this.#events.length;
    const eventBase = { eventId: `${this.runId}:${sequence}`, sequence, runId: this.runId, kind, at: this.now(), previousHash: this.#events.at(-1)?.hash ?? null, payload };
    const event = { ...eventBase, hash: sha256(eventBase) };
    this.#events.push(event);
    return structuredClone(event);
  }

  list(): RunEvent[] { return structuredClone(this.#events); }

  static replay(events: RunEvent[]): RunState {
    if (!events.length || events[0]?.kind !== "RUN_STARTED") throw new Error("event log must begin with RUN_STARTED");
    let state: RunState = "INTAKE";
    let previousHash: string | null = null;
    const ids = new Set<string>();
    for (const [index, event] of events.entries()) {
      if (event.sequence !== index || event.eventId !== `${event.runId}:${index}`) throw new Error("event sequence is invalid");
      if (ids.has(event.eventId)) throw new Error("duplicate event id");
      ids.add(event.eventId);
      if (event.previousHash !== previousHash) throw new Error("event hash chain is invalid");
      const { hash, ...base } = event;
      if (hash !== sha256(base)) throw new Error("event hash is invalid");
      previousHash = hash;
      if (event.kind === "STATE_TRANSITION") {
        const from = event.payload.from as RunState;
        const to = event.payload.to as RunState;
        if (from !== state || !transitions[from]?.includes(to)) throw new Error(`invalid replay transition ${from} -> ${to}`);
        state = to;
      } else if (event.kind === "RUN_INTERRUPTED") state = "STOPPED";
      else if (event.kind === "RUN_COMPLETED") state = "COMPLETE";
    }
    return state;
  }
}

export interface RuntimeLimits {
  maximumModelCalls: number;
  maximumToolCalls: number;
  maximumElapsedTimeMs: number;
  maximumInputTokens: number;
  maximumOutputTokens: number;
  maximumCost: number;
}

export interface RuntimeUsage {
  modelCalls: number;
  toolCalls: number;
  elapsedTimeMs: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

const zeroUsage = (): RuntimeUsage => ({ modelCalls: 0, toolCalls: 0, elapsedTimeMs: 0, inputTokens: 0, outputTokens: 0, cost: 0 });

export class BudgetController {
  #usage = zeroUsage();
  constructor(readonly limits: RuntimeLimits) {}
  usage(): RuntimeUsage { return { ...this.#usage }; }

  tryConsume(delta: Partial<RuntimeUsage>): { ok: true; usage: RuntimeUsage } | { ok: false; reason: string; usage: RuntimeUsage } {
    const next = { ...this.#usage };
    for (const key of Object.keys(next) as (keyof RuntimeUsage)[]) next[key] += delta[key] ?? 0;
    const checks: [keyof RuntimeUsage, keyof RuntimeLimits][] = [
      ["modelCalls", "maximumModelCalls"], ["toolCalls", "maximumToolCalls"], ["elapsedTimeMs", "maximumElapsedTimeMs"],
      ["inputTokens", "maximumInputTokens"], ["outputTokens", "maximumOutputTokens"], ["cost", "maximumCost"],
    ];
    const exceeded = checks.find(([usageKey, limitKey]) => next[usageKey] > this.limits[limitKey]);
    if (exceeded) return { ok: false, reason: `${exceeded[1]} exceeded`, usage: this.usage() };
    this.#usage = next;
    return { ok: true, usage: this.usage() };
  }
}

export class RunStateMachine {
  state: RunState = "INTAKE";
  readonly events: EventLog;
  readonly startedAt: string;
  interruptionReason: string | undefined;

  constructor(readonly runId: string, private readonly now: () => string = () => new Date().toISOString()) {
    this.startedAt = now();
    this.events = new EventLog(runId, now);
    this.events.append("RUN_STARTED", { state: this.state });
  }

  transition(to: RunState): void {
    if (!transitions[this.state].includes(to)) throw new Error(`invalid transition ${this.state} -> ${to}`);
    const from = this.state;
    this.state = to;
    this.events.append("STATE_TRANSITION", { from, to });
    if (to === "COMPLETE") this.events.append("RUN_COMPLETED", {});
  }

  interrupt(reason: string): void {
    if (this.state === "COMPLETE" || this.state === "STOPPED") throw new Error(`cannot interrupt ${this.state}`);
    this.state = "STOPPED";
    this.interruptionReason = reason;
    this.events.append("RUN_INTERRUPTED", { reason });
  }
}

export interface ReceiptInput {
  requestHash: string;
  evidenceManifest: string[];
  perspectiveVersions: Record<string, string>;
  promptVersions: Record<string, string>;
  policyVersion: string;
  providerAndModelVersions: Record<string, string>;
  toolCallManifest: string[];
  claimStatuses: ClaimStatus[];
  reconciliationState: ReconciliationState;
  evaluationSummary: Record<string, boolean>;
  approvals: string[];
  output: unknown;
}

export function createRunReceipt(machine: RunStateMachine, usage: RuntimeUsage, input: ReceiptInput, completedAt: string): RunReceipt {
  const claimSummary = Object.fromEntries(CLAIM_STATUSES.map((status) => [status, input.claimStatuses.filter((item) => item === status).length])) as Record<ClaimStatus, number>;
  const partial = machine.state !== "COMPLETE";
  const receipt: RunReceipt = {
    schemaVersion: SCHEMA_VERSION, contractKind: "run_receipt", id: `${machine.runId}:receipt`, runId: machine.runId,
    createdAt: completedAt, producer: "deterministic-core", inputHashes: [input.requestHash, ...input.evidenceManifest],
    startedAt: machine.startedAt, completedAt, requestHash: input.requestHash, evidenceManifest: input.evidenceManifest,
    perspectiveVersions: input.perspectiveVersions, promptVersions: input.promptVersions, policyVersion: input.policyVersion,
    providerAndModelVersions: input.providerAndModelVersions, toolCallManifest: input.toolCallManifest, claimSummary,
    reconciliationState: input.reconciliationState, evaluationSummary: input.evaluationSummary, approvals: input.approvals,
    costAndLatency: { cost: usage.cost, latencyMs: usage.elapsedTimeMs }, outputHash: sha256(input.output), partial,
  };
  if (partial) receipt.interruptionReason = machine.interruptionReason ?? `run ended in ${machine.state}`;
  return receipt;
}

