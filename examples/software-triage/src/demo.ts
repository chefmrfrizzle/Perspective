import { runSoftwareTriage } from "./index.js";

const scenario = process.argv[2] ?? "consensus";
const result = await runSoftwareTriage(scenario as Parameters<typeof runSoftwareTriage>[0]);
console.log(JSON.stringify(result, null, 2));

