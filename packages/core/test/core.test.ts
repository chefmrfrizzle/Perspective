import assert from "node:assert/strict";
import test from "node:test";
import { BudgetController, createRunReceipt, EventLog, RunStateMachine, type RuntimeLimits } from "../src/index.js";

const limits: RuntimeLimits = { maximumModelCalls: 3, maximumToolCalls: 2, maximumElapsedTimeMs: 1000, maximumInputTokens: 100, maximumOutputTokens: 100, maximumCost: 1 };
const clock = () => "2026-08-09T12:00:00.000Z";

test("valid state transitions replay deterministically", () => {
  const machine = new RunStateMachine("run-1", clock);
  for (const state of ["INTENT_COMPILE", "INTENT_GATE", "PERSPECTIVE_EXECUTE", "CLAIM_NORMALIZE", "EVIDENCE_VALIDATE", "RECONCILE", "EVALUATE", "RELEASE_GATE", "RECEIPT", "COMPLETE"] as const) machine.transition(state);
  assert.equal(EventLog.replay(machine.events.list()), "COMPLETE");
  assert.throws(() => machine.transition("STOPPED"));
});

test("invalid transitions, duplicate events and mutations are rejected", () => {
  const machine = new RunStateMachine("run-2", clock);
  assert.throws(() => machine.transition("RECONCILE"), /invalid transition/);
  machine.transition("INTENT_COMPILE");
  const events = machine.events.list();
  const duplicate = [...events, structuredClone(events[1]!)];
  assert.throws(() => EventLog.replay(duplicate));
  const mutated = machine.events.list();
  mutated[1]!.payload.to = "RECONCILE";
  assert.throws(() => EventLog.replay(mutated), /hash/);
});

test("limit exhaustion does not consume usage and produces a partial receipt", () => {
  const budget = new BudgetController(limits);
  assert.equal(budget.tryConsume({ modelCalls: 3, inputTokens: 80 }).ok, true);
  const exceeded = budget.tryConsume({ modelCalls: 1 });
  assert.equal(exceeded.ok, false);
  const machine = new RunStateMachine("run-budget", clock);
  machine.transition("INTENT_COMPILE");
  machine.interrupt(exceeded.ok ? "unexpected" : exceeded.reason);
  const receipt = createRunReceipt(machine, budget.usage(), { requestHash: "sha256:r", evidenceManifest: [], perspectiveVersions: {}, promptVersions: {}, policyVersion: "0.1.0", providerAndModelVersions: { provider: "mock" }, toolCallManifest: [], claimStatuses: ["UNSUPPORTED"], reconciliationState: "ABSTAIN", evaluationSummary: { limits: false }, approvals: [], output: null }, clock());
  assert.equal(receipt.partial, true);
  assert.match(receipt.interruptionReason ?? "", /maximumModelCalls/);
  assert.equal(receipt.costAndLatency.cost, 0);
});

