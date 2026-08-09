import assert from "node:assert/strict";
import test from "node:test";
import { FIXTURES, runSoftwareTriage, type ScenarioId } from "../src/index.js";

for (const id of Object.keys(FIXTURES) as ScenarioId[]) {
  test(`golden ${id} produces ${FIXTURES[id].expectedState}`, async () => {
    const result = await runSoftwareTriage(id);
    assert.equal(result.reconciliation.state, FIXTURES[id].expectedState);
    assert.equal(result.evaluation.deterministicResults.expectedState, true);
    assert.equal(result.receipt.reconciliationState, FIXTURES[id].expectedState);
    assert.equal(result.receipt.partial, false);
    assert.equal(result.fixture.synthetic, true);
    assert(result.claims.filter((claim) => claim.status === "SUPPORTED").every((claim) => claim.sourceCitations.every((sourceId) => result.sources.some((source) => source.sourceId === sourceId))));
    if (id !== "intent-ambiguity") assert.equal(result.perspectiveResults.length, 3);
  });
}

