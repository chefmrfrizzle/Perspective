import assert from "node:assert/strict";
import test from "node:test";
import { SCHEMA_VERSION, type Claim, type Source } from "../../contracts/src/index.js";
import { EvidenceLedger } from "../src/index.js";

const base = { schemaVersion: SCHEMA_VERSION, runId: "run-1", createdAt: "2026-08-09T12:00:00.000Z", producer: "test", inputHashes: [] };
const source: Source = { ...base, contractKind: "source", id: "source-contract-1", sourceId: "source-1", type: "synthetic", locator: "fixture://source", title: "Synthetic source", origin: "synthetic", acquisitionMethod: "bundled", contentHash: "sha256:s", classification: "synthetic", license: "CC0-1.0", collectedAt: base.createdAt, freshnessPolicy: "fixture", boundaryDecision: "ADMITTED" };
const claim = (overrides: Partial<Claim> = {}): Claim => ({ ...base, contractKind: "claim", id: "claim-contract-1", claimId: "claim-1", proposition: "The synthetic issue reproduces", scope: "fixture", perspectiveIds: ["literal"], sourceCitations: ["source-1"], status: "CANDIDATE", confidence: null, assumptions: [], validatorResults: {}, contradictionIds: [], transitionHistory: [], ...overrides });
const support = { sourceResolved: true, sourceEntails: true, withinBoundary: true, noMaterialContradiction: true };

test("only validated evidence can promote a claim", () => {
  const ledger = new EvidenceLedger(); ledger.addSource(source); ledger.addClaim(claim());
  assert.throws(() => ledger.transitionClaim("claim-1", "SUPPORTED", "generative_model", "model says so", base.createdAt));
  const supported = ledger.transitionClaim("claim-1", "SUPPORTED", "evidence_validator", "source entails claim", base.createdAt, support);
  assert.equal(supported.status, "SUPPORTED");
  assert.equal(supported.transitionHistory.length, 1);
});

test("unresolved source and contradiction block support", () => {
  const missing = new EvidenceLedger(); missing.addClaim(claim());
  assert.throws(() => missing.transitionClaim("claim-1", "SUPPORTED", "evidence_validator", "invalid", base.createdAt, support), /unresolved source/);
  const contradicted = new EvidenceLedger(); contradicted.addSource(source); contradicted.addClaim(claim({ contradictionIds: ["contra-1"] }));
  assert.throws(() => contradicted.transitionClaim("claim-1", "SUPPORTED", "evidence_validator", "invalid", base.createdAt, support), /contradiction/);
});

