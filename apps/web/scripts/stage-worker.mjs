import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

await mkdir(resolve("dist/server"), { recursive: true });
await copyFile(resolve("worker/index.js"), resolve("dist/server/index.js"));
console.log("WORKER_STAGE_OK");
