import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import { parse } from "yaml";

JSON.parse(await readFile(resolve("package.json"), "utf8"));
JSON.parse(await readFile(resolve("schemas/project-spec.schema.json"), "utf8"));
parse(await readFile(resolve("PROJECT_SPEC.yaml"), "utf8"));
parse(await readFile(resolve("BUILD_QUEUE.yaml"), "utf8"));
console.log("FORMAT_CHECK_OK");

