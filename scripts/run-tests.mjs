import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";

const filter = process.argv[2];
const root = resolve(process.cwd(), ".build", "packages");
const files = [];
const visit = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (entry.name.endsWith(".test.js") && (!filter || path.includes(`\\${filter}\\`) || path.includes(`/${filter}/`))) files.push(path);
  }
};
await visit(root);
if (!files.length) {
  console.error(`No compiled tests found${filter ? ` for ${filter}` : ""}`);
  process.exit(1);
}
const result = spawnSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
process.exit(result.status ?? 1);

