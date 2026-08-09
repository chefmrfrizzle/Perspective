import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import test from "node:test";

const cli = resolve(process.cwd(), ".build", "apps", "cli", "src", "index.js");
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: process.cwd(), encoding: "utf8" });

test("CLI lists synthetic scenarios and runs a receipt", () => {
  const scenarios = run("scenarios"); assert.equal(scenarios.status, 0); assert.equal(JSON.parse(scenarios.stdout).length, 6);
  const receipt = run("receipt", "consensus"); assert.equal(receipt.status, 0); const parsed = JSON.parse(receipt.stdout); assert.equal(parsed.contractKind, "run_receipt"); assert.equal(parsed.reconciliationState, "CONSENSUS");
});

test("CLI returns a meaningful non-zero exit code for invalid input", () => {
  const result = run("run", "not-a-scenario"); assert.equal(result.status, 2); assert.equal(JSON.parse(result.stderr).error, "UNKNOWN_SCENARIO");
});
