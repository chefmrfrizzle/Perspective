#!/usr/bin/env node
import { FIXTURES, runSoftwareTriage, type ScenarioId } from "../../../examples/software-triage/src/index.js";

const [command = "help", argument = "consensus"] = process.argv.slice(2);
const usage = {
  name: "Perspective Lattice CLI",
  usage: "pnpm cli -- <scenarios|run|receipt> [scenario]",
  offline: true,
  persistence: "explicit export only",
};

if (command === "help" || command === "--help" || command === "-h") {
  console.log(JSON.stringify(usage, null, 2));
} else if (command === "scenarios") {
  console.log(JSON.stringify(Object.values(FIXTURES).map(({ id, title, expectedState }) => ({ id, title, expectedState, synthetic: true })), null, 2));
} else if (command === "run" || command === "receipt") {
  if (!(argument in FIXTURES)) {
    console.error(JSON.stringify({ error: "UNKNOWN_SCENARIO", scenario: argument, available: Object.keys(FIXTURES) }));
    process.exitCode = 2;
  } else {
    const result = await runSoftwareTriage(argument as ScenarioId);
    console.log(JSON.stringify(command === "receipt" ? result.receipt : result, null, 2));
    if (!result.evaluation.gateDecisions.release) process.exitCode = 1;
  }
} else {
  console.error(JSON.stringify({ error: "UNKNOWN_COMMAND", command, ...usage }));
  process.exitCode = 2;
}
