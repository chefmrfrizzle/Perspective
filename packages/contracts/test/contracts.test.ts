import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import {
  CLAIM_STATUSES, RECONCILIATION_STATES, SCHEMA_VERSION, validateClaim, validateClaimTransition,
  validateContradiction, validateEvaluationReport, validateIntentContract, validatePerspectiveContract,
  validatePerspectiveResult, validateReconciliationResult, validateRunReceipt, validateSource,
} from "../src/index.js";

const envelope = (contractKind: string) => ({ schemaVersion: SCHEMA_VERSION, contractKind, id: `${contractKind}-1`, runId: "run-1", createdAt: "2026-08-09T12:00:00.000Z", producer: "test", inputHashes: [] });
const load = async (path: string) => JSON.parse(await readFile(resolve(process.cwd(), "evals", "contracts", path), "utf8"));

test("valid and invalid intent fixtures fail closed for exact reasons", async () => {
  assert.equal(validateIntentContract(await load("valid/intent.json")).ok, true);
  const missing = validateIntentContract(await load("invalid/intent-missing-field.json"));
  assert.equal(missing.ok, false); if (!missing.ok) assert(missing.errors.includes("missing field: objective"));
  const unknown = validateIntentContract(await load("invalid/intent-unknown-field.json"));
  assert.equal(unknown.ok, false); if (!unknown.ok) assert(unknown.errors.includes("unknown field: silentOverride"));
  const version = validateIntentContract(await load("invalid/intent-version-mismatch.json"));
  assert.equal(version.ok, false); if (!version.ok) assert(version.errors.includes("invalid field: schemaVersion"));
});

test("all runtime contract validators accept valid minimal contracts", () => {
  assert(validatePerspectiveContract({ ...envelope("perspective"), perspectiveId: "literal", version: "0.1.0", objective: "Read literally", mustChallenge: [], abstainWhen: [], requestHash: "sha256:r", evidenceManifestHash: "sha256:e", capabilities: [], budget: { calls: 1 }, outputSchema: "perspective_result" }).ok);
  assert(validatePerspectiveResult({ ...envelope("perspective_result"), perspectiveContractHash: "sha256:p", conclusion: "Candidate", candidateClaims: [], assumptions: [], evidenceRefs: [], risks: [], unansweredQuestions: [], abstention: null, providerMetadata: {}, budgetUsage: {}, outputHash: "sha256:o" }).ok);
  assert(validateSource({ ...envelope("source"), sourceId: "source-1", type: "synthetic", locator: "fixture://issue", title: "Issue", origin: "synthetic", acquisitionMethod: "bundled", contentHash: "sha256:s", classification: "synthetic", license: "CC0-1.0", collectedAt: "2026-08-09T12:00:00.000Z", freshnessPolicy: "fixture", boundaryDecision: "ADMITTED" }).ok);
  assert(validateClaim({ ...envelope("claim"), claimId: "claim-1", proposition: "The issue reproduces", scope: "fixture", perspectiveIds: ["literal"], sourceCitations: ["source-1"], status: "CANDIDATE", confidence: null, assumptions: [], validatorResults: {}, contradictionIds: [], transitionHistory: [] }).ok);
  assert(validateContradiction({ ...envelope("contradiction"), contradictionId: "contra-1", claimIds: ["claim-1"], sourceIds: ["source-1"], proposition: "Reproduction differs", type: "direct", materiality: "MATERIAL", evidenceBySide: {}, resolutionStatus: "OPEN", rationale: "", approvalId: null }).ok);
  assert(validateReconciliationResult({ ...envelope("reconciliation_result"), state: "EVIDENCE_GAP", perspectiveResultHashes: [], agreedClaims: [], conditions: [], disagreements: [], evidenceGaps: ["logs"], proposedOutput: "", rationale: "Missing logs" }).ok);
  assert(validateEvaluationReport({ ...envelope("evaluation_report"), suiteVersions: {}, inputHashes: [], deterministicResults: {}, modelAssistedResults: {}, severities: {}, invariantImpacts: [], gateDecisions: {}, unresolvedRisks: [] }).ok);
  assert(validateRunReceipt({ ...envelope("run_receipt"), startedAt: "2026-08-09T12:00:00.000Z", completedAt: "2026-08-09T12:00:01.000Z", requestHash: "sha256:r", evidenceManifest: [], perspectiveVersions: {}, promptVersions: {}, policyVersion: "0.1.0", providerAndModelVersions: { provider: "mock" }, toolCallManifest: [], claimSummary: Object.fromEntries(CLAIM_STATUSES.map((status) => [status, 0])), reconciliationState: "ABSTAIN", evaluationSummary: {}, approvals: [], costAndLatency: { cost: 0, latencyMs: 1000 }, outputHash: "sha256:o", partial: false }).ok);
  assert.equal(RECONCILIATION_STATES.length, 6);
});

test("unsupported claims cannot silently become supported", () => {
  for (const from of CLAIM_STATUSES) {
    if (from === "SUPPORTED") continue;
    assert.equal(validateClaimTransition(from, "SUPPORTED", "generative_model").ok, false);
    assert.equal(validateClaimTransition(from, "SUPPORTED", "perspective_consensus").ok, false);
    assert.equal(validateClaimTransition(from, "SUPPORTED", "evidence_validator", { sourceResolved: true, sourceEntails: true, withinBoundary: true, noMaterialContradiction: false }).ok, false);
  }
  assert.equal(validateClaimTransition("CANDIDATE", "SUPPORTED", "evidence_validator", { sourceResolved: true, sourceEntails: true, withinBoundary: true, noMaterialContradiction: true }).ok, true);
});

test("invalid enum values and contract kinds fail", () => {
  const badClaim = { ...envelope("claim"), claimId: "claim-1", proposition: "x", scope: "x", perspectiveIds: [], sourceCitations: [], status: "VERIFIED", confidence: null, assumptions: [], validatorResults: {}, contradictionIds: [], transitionHistory: [] };
  assert.equal(validateClaim(badClaim).ok, false);
  const wrongKind = { ...envelope("intent"), contractKind: "claim", objective: "x", audience: [], deliverable: "x", entities: [], constraints: [], nonGoals: [], permittedAssumptions: [], prohibitedAssumptions: [], requiredEvidence: [], acceptanceTests: [], approvalBoundaries: [], unresolvedQuestions: [] };
  assert.equal(validateIntentContract(wrongKind).ok, false);
});
