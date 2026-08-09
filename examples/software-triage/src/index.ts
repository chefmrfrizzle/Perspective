import { SCHEMA_VERSION, validateRunReceipt, type Claim, type Contradiction, type EvaluationReport, type Source } from "../../../packages/contracts/src/index.js";
import { BudgetController, createRunReceipt, RunStateMachine, sha256 } from "../../../packages/core/src/index.js";
import { EvidenceLedger } from "../../../packages/evidence/src/index.js";
import { compileIntent, createPerspectiveContracts, executeIndependentPerspectives, reconcile } from "../../../packages/perspectives/src/index.js";
import { MockProvider } from "../../../packages/providers/mock/src/index.js";
import { FIXTURES, type ScenarioId } from "./fixtures.js";

const at = "2026-08-09T12:00:00.000Z";
const limits = { maximumModelCalls: 3, maximumToolCalls: 0, maximumElapsedTimeMs: 5000, maximumInputTokens: 12000, maximumOutputTokens: 4500, maximumCost: 0 };
const common = (runId: string, id: string, inputHashes: string[] = []) => ({ schemaVersion: SCHEMA_VERSION, id, runId, createdAt: at, producer: "software-triage-example", inputHashes });

export async function runSoftwareTriage(id: ScenarioId = "consensus") {
  const fixture = FIXTURES[id];
  const runId = `software-triage:${fixture.id}`;
  const machine = new RunStateMachine(runId, () => at);
  const budget = new BudgetController(limits);
  const evidenceManifest = fixture.evidence.map((item) => sha256(item));
  const intent = compileIntent(runId, fixture.request, fixture.evidence.map((item) => item.id), fixture.ambiguity);
  machine.transition("INTENT_COMPILE");
  machine.transition("INTENT_GATE");

  const ledger = new EvidenceLedger();
  const sources: Source[] = fixture.evidence.map((item) => ({
    ...common(runId, `${runId}:${item.id}`, [sha256(item.content)]), contractKind: "source", sourceId: item.id,
    type: "synthetic_fixture", locator: `fixture://${fixture.id}/${item.id}`, title: item.title,
    origin: "Perspective Lattice synthetic pack", acquisitionMethod: "bundled", contentHash: sha256(item.content),
    classification: "synthetic", license: "CC0-1.0", collectedAt: at,
    freshnessPolicy: item.stale ? "STALE" : "FIXTURE_IMMUTABLE", boundaryDecision: "ADMITTED",
  }));
  for (const source of sources) ledger.addSource(source);

  const contradictions: Contradiction[] = fixture.contradictions.map((text, index) => ({
    ...common(runId, `${runId}:contradiction-${index + 1}`), contractKind: "contradiction", contradictionId: `contradiction-${index + 1}`,
    claimIds: fixture.claims.map((claim) => claim.id), sourceIds: fixture.evidence.map((item) => item.id), proposition: text,
    type: "direct", materiality: "MATERIAL", evidenceBySide: {}, resolutionStatus: "OPEN",
    rationale: "Synthetic golden disagreement", approvalId: null,
  }));
  const claims: Claim[] = [];
  let perspectiveResults: Awaited<ReturnType<typeof executeIndependentPerspectives>> = [];

  if (!fixture.ambiguity.length) {
    machine.transition("PERSPECTIVE_EXECUTE");
    const provider = new MockProvider();
    for (const [perspectiveId, output] of Object.entries(fixture.perspectiveOutputs)) provider.register("perspective_execute", output, perspectiveId);
    const contracts = createPerspectiveContracts(runId, sha256(fixture.request), sha256(evidenceManifest));
    perspectiveResults = await executeIndependentPerspectives(provider, contracts);
    for (const result of perspectiveResults) {
      const consumed = budget.tryConsume({ modelCalls: 1, inputTokens: Number(result.budgetUsage.inputTokens ?? 0), outputTokens: Number(result.budgetUsage.outputTokens ?? 0), cost: 0 });
      if (!consumed.ok) throw new Error(consumed.reason);
    }
    machine.transition("CLAIM_NORMALIZE");
    for (const definition of fixture.claims) {
      const claim: Claim = {
        ...common(runId, `${runId}:${definition.id}`), contractKind: "claim", claimId: definition.id,
        proposition: definition.proposition, scope: fixture.id, perspectiveIds: perspectiveResults.map((result) => result.id),
        sourceCitations: definition.sourceId ? [definition.sourceId] : [], status: "CANDIDATE", confidence: null,
        assumptions: [], validatorResults: {}, contradictionIds: definition.validation === "contested" ? contradictions.map((item) => item.contradictionId) : [], transitionHistory: [],
      };
      ledger.addClaim(claim);
      const sourceResolved = definition.sourceId ? sources.some((source) => source.sourceId === definition.sourceId) : false;
      const updated = definition.validation === "supported"
        ? ledger.transitionClaim(definition.id, "SUPPORTED", "evidence_validator", "Synthetic source exactly entails the golden claim", at, { sourceResolved, sourceEntails: true, withinBoundary: true, noMaterialContradiction: true })
        : ledger.transitionClaim(definition.id, definition.validation === "contested" ? "CONTESTED" : "UNSUPPORTED", "deterministic_core", "Golden validator did not establish support", at);
      claims.push(updated);
    }
    machine.transition("EVIDENCE_VALIDATE");
    machine.transition("RECONCILE");
  }

  const supported = claims.filter((claim) => claim.status === "SUPPORTED").map((claim) => claim.claimId);
  const contested = claims.filter((claim) => claim.status === "CONTESTED").map((claim) => claim.claimId);
  const unsupported = claims.filter((claim) => claim.status === "UNSUPPORTED").map((claim) => claim.claimId);
  const reconciliation = reconcile({ runId, resultHashes: perspectiveResults.map((result) => result.outputHash), supportedClaimIds: supported, contestedClaimIds: contested, unsupportedClaimIds: unsupported, contradictions: fixture.contradictions, conditions: fixture.conditions, ambiguity: fixture.ambiguity, perspectiveResults });

  if (fixture.ambiguity.length) {
    machine.transition("RECEIPT");
    machine.transition("COMPLETE");
  } else {
    machine.transition("EVALUATE");
    machine.transition("RELEASE_GATE");
    machine.transition("RECEIPT");
    machine.transition("COMPLETE");
  }

  const evaluation: EvaluationReport = {
    ...common(runId, `${runId}:evaluation`, [sha256(reconciliation)]), contractKind: "evaluation_report",
    suiteVersions: { golden: "0.1.0" }, inputHashes: [sha256(fixture)],
    deterministicResults: {
      expectedState: reconciliation.state === fixture.expectedState,
      supportedSourcesResolve: claims.filter((claim) => claim.status === "SUPPORTED").every((claim) => claim.sourceCitations.every((sourceId) => sources.some((source) => source.sourceId === sourceId))),
      independenceBarrier: perspectiveResults.length === 0 || perspectiveResults.length === 3,
    },
    modelAssistedResults: {}, severities: {}, invariantImpacts: [], gateDecisions: { release: reconciliation.state === fixture.expectedState },
    unresolvedRisks: reconciliation.state === "CONSENSUS" ? [] : ["Human review or additional evidence may be required"],
  };
  const receipt = createRunReceipt(machine, budget.usage(), {
    requestHash: sha256(fixture.request), evidenceManifest, perspectiveVersions: Object.fromEntries(perspectiveResults.map((result) => [result.id, "0.1.0"])),
    promptVersions: { triage: "0.1.0" }, policyVersion: "0.1.0", providerAndModelVersions: { provider: "mock", model: "perspective-lattice-fixture-v1" },
    toolCallManifest: [], claimStatuses: claims.map((claim) => claim.status), reconciliationState: reconciliation.state,
    evaluationSummary: evaluation.gateDecisions, approvals: ["approval_20260809_initial"], output: { intent, reconciliation },
  }, at);
  const receiptValidation = validateRunReceipt(receipt);
  if (!receiptValidation.ok) throw new Error(receiptValidation.errors.join("; "));
  return { fixture: { id: fixture.id, title: fixture.title, synthetic: true, expectedState: fixture.expectedState }, intent, sources, perspectiveResults, claims, contradictions, reconciliation, evaluation, receipt, events: machine.events.list() };
}

export { FIXTURES, type ScenarioId } from "./fixtures.js";

