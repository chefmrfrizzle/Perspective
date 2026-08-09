import assert from "node:assert/strict";
import test from "node:test";
import { MockProvider } from "../src/index.js";

test("mock provider is deterministic, credentialless and zero-cost", async () => {
  const provider = new MockProvider();
  provider.register("analyze", { conclusion: "synthetic" }, "literal");
  const request = { operation: "analyze", perspectiveId: "literal", inputHash: "sha256:r", payload: { text: "fixture" } };
  const first = await provider.generate(request); const second = await provider.generate(request);
  assert.deepEqual(first, second); assert.equal(first.cost, 0); assert.equal(first.provider, "mock");
  await assert.rejects(() => provider.generate({ ...request, perspectiveId: "unknown" }), /fixture not found/);
});
