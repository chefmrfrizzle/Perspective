import assert from "node:assert/strict";
import test from "node:test";
import { SCHEMA_VERSION, type PerspectiveResult } from "../../contracts/src/index.js";
import { IndependenceBarrier, TRIAGE_PERSPECTIVES, createPerspectiveContracts } from "../src/index.js";

test("domain roles map one-to-one to the approved generic objectives", () => {
  assert.deepEqual(TRIAGE_PERSPECTIVES.map((item) => [item.perspectiveId, item.genericObjective]), [["issue_reporter", "literal_interpreter"], ["repository_maintainer", "practical_operator"], ["security_reviewer", "adversarial_examiner"]]);
  assert.equal(createPerspectiveContracts("run-1", "sha256:r", "sha256:e").length, 3);
});

test("independence barrier reveals nothing before every result is sealed", () => {
  const ids = ["a", "b", "c"]; const barrier = new IndependenceBarrier(ids);
  const result = (id: string): PerspectiveResult => ({ schemaVersion: SCHEMA_VERSION, contractKind: "perspective_result", id, runId: "run-1", createdAt: "2026-08-09T12:00:00.000Z", producer: "test", inputHashes: [], perspectiveContractHash: "sha256:p", conclusion: "candidate", candidateClaims: [], assumptions: [], evidenceRefs: [], risks: [], unansweredQuestions: [], abstention: null, providerMetadata: {}, budgetUsage: {}, outputHash: `sha256:${id}` });
  barrier.submit(result("a")); assert.throws(() => barrier.results(), /not complete/);
  barrier.submit(result("b")); assert.throws(() => barrier.results(), /not complete/);
  barrier.submit(result("c")); assert.equal(barrier.results().length, 3);
  assert.throws(() => barrier.submit(result("c")), /duplicate/);
});

