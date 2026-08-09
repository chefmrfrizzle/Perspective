import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse } from "yaml";

const root = process.cwd();
const spec = parse(await readFile(resolve(root, "PROJECT_SPEC.yaml"), "utf8"));
const schema = JSON.parse(await readFile(resolve(root, "schemas/project-spec.schema.json"), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const errors = [];

if (!validate(spec)) {
  errors.push(...(validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`));
}

const unique = (items, label) => {
  const duplicates = items.filter((item, index) => items.indexOf(item) !== index);
  if (duplicates.length) errors.push(`${label} contains duplicates: ${[...new Set(duplicates)].join(", ")}`);
};

const requirementIds = spec.requirements.map((item) => item.id);
const testIds = spec.acceptance_tests.map((item) => item.id);
const approvalIds = spec.approval_records.map((item) => item.id);
unique(requirementIds, "requirements");
unique(testIds, "acceptance_tests");
unique(approvalIds, "approval_records");

for (const requirement of spec.requirements) {
  for (const testId of requirement.acceptance_tests) {
    if (!testIds.includes(testId)) errors.push(`${requirement.id} references unknown ${testId}`);
  }
}
for (const trace of spec.artifact_traceability) {
  for (const requirementId of trace.requirement_ids) {
    if (!requirementIds.includes(requirementId)) errors.push(`${trace.artifact} references unknown ${requirementId}`);
  }
  for (const testId of trace.acceptance_tests) {
    if (!testIds.includes(testId)) errors.push(`${trace.artifact} references unknown ${testId}`);
  }
}
for (const decision of spec.human_decisions_required_before_implementation) {
  if (decision.status !== "APPROVED") errors.push(`${decision.id} is not approved`);
  if (!approvalIds.includes(decision.approval_id)) errors.push(`${decision.id} has unknown approval ${decision.approval_id}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`PROJECT_SPEC_VALID requirements=${requirementIds.length} tests=${testIds.length} approvals=${approvalIds.length}`);

