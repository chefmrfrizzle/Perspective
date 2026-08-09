import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { FIXTURES, runSoftwareTriage } from "../.build/examples/software-triage/src/index.js";

const results = await Promise.all(Object.keys(FIXTURES).map((id) => runSoftwareTriage(id)));
const target = resolve("apps/web/src/demo-results.json");
await mkdir(resolve("apps/web/src"), { recursive: true });
await writeFile(target, `${JSON.stringify(results, null, 2)}\n`, "utf8");
console.log(`WEB_DEMO_DATA_OK scenarios=${results.length}`);
