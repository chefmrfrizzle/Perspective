import type { IntentContract, PerspectiveContract, PerspectiveResult, ReconciliationResult } from "../../contracts/src/index.js";
import { SCHEMA_VERSION, validatePerspectiveResult } from "../../contracts/src/index.js";
import { sha256 } from "../../core/src/index.js";
import type { MockProvider } from "../../providers/mock/src/index.js";

export interface PerspectiveDefinition {
  perspectiveId: "issue_reporter" | "repository_maintainer" | "security_reviewer";
  genericObjective: "literal_interpreter" | "practical_operator" | "adversarial_examiner";
  objective: string;
  mustChallenge: string[];
  abstainWhen: string[];
}

export const TRIAGE_PERSPECTIVES: PerspectiveDefinition[] = [
  { perspectiveId: "issue_reporter", genericObjective: "literal_interpreter", objective: "Represent the report literally and identify explicit reproduction facts", mustChallenge: ["unsupported inference", "transcription error", "conflicting instruction"], abstainWhen: ["material intent is ambiguous"] },
  { perspectiveId: "repository_maintainer", genericObjective: "practical_operator", objective: "Assess operational triage usefulness within the approved scope", mustChallenge: ["infeasible requirement", "missing acceptance criterion", "unbounded runtime"], abstainWhen: ["useful action requires an unauthorized assumption"] },
  { perspectiveId: "security_reviewer", genericObjective: "adversarial_examiner", objective: "Identify security, privacy, manipulation and evidence risks", mustChallenge: ["prompt injection", "data leakage", "tool overreach", "fake consensus", "citation laundering", "memory poisoning"], abstainWhen: ["risk cannot be bounded"] },
];

const envelope = <K extends PerspectiveContract["contractKind"] | PerspectiveResult["contractKind"]>(kind: K, id: string, runId: string, inputHashes: string[]) => ({ schemaVersion: SCHEMA_VERSION, contractKind: kind, id, runId, createdAt: "2026-08-09T12:00:00.000Z", producer: "synthetic-triage-pack", inputHashes });

export function compileIntent(runId: string, request: string, evidenceIds: string[], ambiguity: string[] = []): IntentContract {
  return {
    schemaVersion: SCHEMA_VERSION, contractKind: "intent", id: `${runId}:intent`, runId, createdAt: "2026-08-09T12:00:00.000Z", producer: "intent-compiler", inputHashes: [sha256(request), ...evidenceIds],
    objective: request.trim(), audience: ["open-source maintainer"], deliverable: "Evidence-linked software issue triage",
    entities: ["synthetic issue", "synthetic repository"], constraints: ["offline", "synthetic evidence only", "no external action"],
    nonGoals: ["modify a repository", "publish externally", "access private data"], permittedAssumptions: ["fixtures are synthetic"],
    prohibitedAssumptions: ["missing evidence is permission", "perspective agreement proves truth"], requiredEvidence: evidenceIds,
    acceptanceTests: ["AT-005", "AT-006", "AT-008", "AT-012"], approvalBoundaries: ["no external or irreversible action"], unresolvedQuestions: ambiguity,
  };
}

export function createPerspectiveContracts(runId: string, requestHash: string, evidenceManifestHash: string): PerspectiveContract[] {
  return TRIAGE_PERSPECTIVES.map((definition) => ({
    ...envelope("perspective", `${runId}:${definition.perspectiveId}:contract`, runId, [requestHash, evidenceManifestHash]),
    perspectiveId: definition.perspectiveId, version: "0.1.0", objective: `${definition.genericObjective}: ${definition.objective}`,
    mustChallenge: definition.mustChallenge, abstainWhen: definition.abstainWhen, requestHash, evidenceManifestHash,
    capabilities: ["read_immutable_request", "read_admitted_evidence", "submit_sealed_result"],
    budget: { maximumModelCalls: 1, maximumToolCalls: 0, maximumInputTokens: 4000, maximumOutputTokens: 1500, maximumCost: 0 },
    outputSchema: "perspective_result@0.1.0",
  }));
}

export class IndependenceBarrier {
  readonly #sealed = new Map<string, PerspectiveResult>();
  constructor(readonly expectedIds: string[]) {}
  submit(result: PerspectiveResult): void {
    if (!this.expectedIds.includes(result.id)) throw new Error(`unexpected perspective result ${result.id}`);
    if (this.#sealed.has(result.id)) throw new Error(`duplicate perspective result ${result.id}`);
    this.#sealed.set(result.id, structuredClone(result));
  }
  results(): PerspectiveResult[] {
    if (this.#sealed.size !== this.expectedIds.length) throw new Error("independence barrier is not complete");
    return this.expectedIds.map((id) => structuredClone(this.#sealed.get(id)!));
  }
}

export async function executeIndependentPerspectives(provider: MockProvider, contracts: PerspectiveContract[]): Promise<PerspectiveResult[]> {
  const expectedIds = contracts.map((contract) => `${contract.runId}:${contract.perspectiveId}:result`);
  const barrier = new IndependenceBarrier(expectedIds);
  await Promise.all(contracts.map(async (contract) => {
    const response = await provider.generate({ operation: "perspective_execute", perspectiveId: contract.perspectiveId, inputHash: sha256(contract), payload: { objective: contract.objective, requestHash: contract.requestHash, evidenceManifestHash: contract.evidenceManifestHash } });
    const output = response.output;
    const result: PerspectiveResult = {
      ...envelope("perspective_result", `${contract.runId}:${contract.perspectiveId}:result`, contract.runId, [sha256(contract)]),
      perspectiveContractHash: sha256(contract), conclusion: String(output.conclusion ?? ""),
      candidateClaims: Array.isArray(output.candidateClaims) ? output.candidateClaims.map(String) : [], assumptions: Array.isArray(output.assumptions) ? output.assumptions.map(String) : [],
      evidenceRefs: Array.isArray(output.evidenceRefs) ? output.evidenceRefs.map(String) : [], risks: Array.isArray(output.risks) ? output.risks.map(String) : [],
      unansweredQuestions: Array.isArray(output.unansweredQuestions) ? output.unansweredQuestions.map(String) : [], abstention: typeof output.abstention === "string" ? output.abstention : null,
      providerMetadata: { provider: response.provider, model: response.model, responseHash: response.responseHash },
      budgetUsage: { modelCalls: 1, inputTokens: response.inputTokens, outputTokens: response.outputTokens, cost: response.cost }, outputHash: sha256(output),
    };
    const validation = validatePerspectiveResult(result);
    if (!validation.ok) throw new Error(validation.errors.join("; "));
    barrier.submit(result);
  }));
  return barrier.results();
}

export interface ReconcileInput {
  runId: string;
  resultHashes: string[];
  supportedClaimIds: string[];
  contestedClaimIds: string[];
  unsupportedClaimIds: string[];
  contradictions: string[];
  conditions: string[];
  ambiguity: string[];
  perspectiveResults: PerspectiveResult[];
}

export function reconcile(input: ReconcileInput): ReconciliationResult {
  let state: ReconciliationResult["state"];
  if (input.ambiguity.length) state = "INTENT_AMBIGUITY";
  else if (input.perspectiveResults.some((result) => result.abstention)) state = "ABSTAIN";
  else if (input.contradictions.length || input.contestedClaimIds.length) state = "MATERIAL_DISAGREEMENT";
  else if (input.unsupportedClaimIds.length) state = "EVIDENCE_GAP";
  else if (input.conditions.length) state = "CONDITIONAL_CONSENSUS";
  else state = "CONSENSUS";
  return {
    schemaVersion: SCHEMA_VERSION, contractKind: "reconciliation_result", id: `${input.runId}:reconciliation`, runId: input.runId,
    createdAt: "2026-08-09T12:00:00.000Z", producer: "bounded-reconciler", inputHashes: input.resultHashes,
    state, perspectiveResultHashes: input.resultHashes, agreedClaims: input.supportedClaimIds, conditions: input.conditions,
    disagreements: [...input.contestedClaimIds, ...input.contradictions], evidenceGaps: input.unsupportedClaimIds,
    proposedOutput: state === "CONSENSUS" || state === "CONDITIONAL_CONSENSUS" ? "Triage recommendation is reviewable." : "Human review or more evidence is required.",
    rationale: `Deterministic precedence selected ${state}; majority agreement was not used as evidence.`,
  };
}
