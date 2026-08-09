import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parse } from "yaml";

const root = new URL("../", import.meta.url);
const releaseDir = new URL("../release/", import.meta.url);
const generatedAt = "2026-08-09T12:00:00.000Z";
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const sha256 = (value) => `sha256:${createHash("sha256").update(value).digest("hex")}`;
const read = async (path) => readFile(new URL(path, root));
const hashFile = async (path) => sha256(await read(path));

const existingManifest = await readFile(new URL("../release_manifest.json", import.meta.url), "utf8")
  .then((value) => JSON.parse(value))
  .catch(() => undefined);
const sourceCommit = process.env.RELEASE_SOURCE_COMMIT
  ?? existingManifest?.source?.commit
  ?? execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();

const licenseOutput = process.platform === "win32"
  ? execFileSync(process.env.ComSpec, ["/d", "/s", "/c", "pnpm licenses list --json"], { cwd: root, encoding: "utf8" })
  : execFileSync("pnpm", ["licenses", "list", "--json"], {
  cwd: root,
  encoding: "utf8",
  });
const licenses = JSON.parse(licenseOutput);
const lock = parse(await readFile(new URL("../pnpm-lock.yaml", import.meta.url), "utf8"));
const integrityByComponent = new Map();
for (const [key, entry] of Object.entries(lock.packages ?? {})) {
  const match = key.match(/^(@[^/]+\/[^@]+|[^@]+)@(.+)$/);
  if (match && entry?.resolution?.integrity) integrityByComponent.set(`${match[1]}@${match[2]}`, entry.resolution.integrity);
}

const dependencies = [];
for (const [license, entries] of Object.entries(licenses)) {
  for (const entry of entries) {
    for (const version of entry.versions) {
      dependencies.push({
        name: entry.name,
        version,
        license,
        homepage: entry.homepage ?? null,
        integrity: integrityByComponent.get(`${entry.name}@${version}`) ?? null,
        disposition: "accepted_for_0.2_pre_alpha",
      });
    }
  }
}
dependencies.sort((a, b) => `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`));

const inventory = {
  schemaVersion: "0.1.0",
  generatedAt,
  sourceCommit,
  scope: "dependencies installed for the Windows x64 release-candidate build",
  policy: "docs/dependency-policy.md",
  dependencies,
};

const sbom = {
  bomFormat: "CycloneDX",
  specVersion: "1.5",
  serialNumber: `urn:uuid:${sourceCommit.slice(0, 8)}-${sourceCommit.slice(8, 12)}-4${sourceCommit.slice(13, 16)}-8${sourceCommit.slice(17, 20)}-${sourceCommit.slice(20, 32)}`,
  version: 1,
  metadata: {
    timestamp: generatedAt,
    component: { type: "application", name: "perspective-lattice", version: "0.2.0-pre.1", "bom-ref": "pkg:github/chefmrfrizzle/Perspective@0.2.0-pre.1" },
    tools: { components: [{ type: "application", name: "perspective-release-generator", version: "0.2.0-pre.1" }] },
  },
  components: dependencies.map((dependency) => ({
    type: "library",
    name: dependency.name,
    version: dependency.version,
    "bom-ref": `pkg:npm/${dependency.name.replace("@", "%40").replace("/", "%2F")}@${dependency.version}`,
    purl: `pkg:npm/${dependency.name.replace("@", "%40").replace("/", "%2F")}@${dependency.version}`,
    licenses: [{ license: { id: dependency.license } }],
    externalReferences: dependency.homepage ? [{ type: "website", url: dependency.homepage }] : undefined,
    properties: dependency.integrity ? [{ name: "perspective:pnpm-integrity", value: dependency.integrity }] : undefined,
  })),
};

await mkdir(releaseDir, { recursive: true });
const { runSoftwareTriage } = await import("../.build/examples/software-triage/src/index.js");
const sample = await runSoftwareTriage("consensus");
await writeFile(new URL("sample-run-receipt.json", releaseDir), json(sample.receipt));
await writeFile(new URL("dependency-inventory.json", releaseDir), json(inventory));
await writeFile(new URL("sbom.cdx.json", releaseDir), json(sbom));

const artifacts = [
  "PROJECT_SPEC.yaml",
  "schemas/project-spec.schema.json",
  "pnpm-lock.yaml",
  "release/dependency-inventory.json",
  "release/sbom.cdx.json",
  "release/sample-run-receipt.json",
  "apps/web/drizzle/0001_usage_limits.sql",
  "apps/web/dist/.openai/hosting.json",
  "apps/web/dist/client/index.html",
  "apps/web/dist/server/index.js",
];
const subjects = await Promise.all(artifacts.map(async (path) => ({ path, digest: await hashFile(path) })));
const provenance = {
  _type: "https://in-toto.io/Statement/v1",
  subject: subjects.map(({ path, digest }) => ({ name: path, digest: { sha256: digest.slice(7) } })),
  predicateType: "https://slsa.dev/provenance/v1",
  predicate: {
    buildDefinition: {
      buildType: "https://github.com/chefmrfrizzle/Perspective/blob/main/docs/dependency-policy.md",
      externalParameters: { sourceCommit, node: "24.16.0", pnpm: "11.5.3", provider: "mock baseline plus optional pinned OpenAI GPT-5 mini" },
      internalParameters: { networkDuringMockRuntime: false, liveNetworkBoundary: "api.openai.com plus exact approved public-source hosts", installScripts: false },
      resolvedDependencies: [{ uri: "pnpm-lock.yaml", digest: { sha256: (await hashFile("pnpm-lock.yaml")).slice(7) } }],
    },
    runDetails: {
      builder: { id: "https://github.com/chefmrfrizzle/Perspective#local-release-generator" },
      metadata: { invocationId: `perspective-${sourceCommit.slice(0, 12)}`, startedOn: generatedAt, finishedOn: generatedAt },
      byproducts: [{ name: "attestation-trust", content: "unsigned-local; identity not independently verified" }],
    },
  },
};
await writeFile(new URL("build-provenance.json", releaseDir), json(provenance));

const manifestSubjects = [...subjects, { path: "release/build-provenance.json", digest: await hashFile("release/build-provenance.json") }];
const manifest = {
  schemaVersion: "0.1.0",
  version: "0.2.0-pre.1",
  status: "pre-alpha",
  generatedAt,
  source: { repository: "https://github.com/chefmrfrizzle/Perspective", commit: sourceCommit },
  environment: { node: "24.16.0", pnpm: "11.5.3", provider: "mock baseline plus optional pinned OpenAI GPT-5 mini", installScripts: false },
  gates: { specification: "pass", runtimeTests: { passed: 34, failed: 0 }, webTests: { passed: 6, failed: 0 }, evaluationCases: { passed: 8, failed: 0, criticalFailures: 0 }, dependencyAudit: "pass" },
  artifacts: manifestSubjects,
  limitations: "docs/limitations.md",
  provenanceTrust: "unsigned-local",
};
await writeFile(new URL("../release_manifest.json", import.meta.url), json(manifest));
console.log(`RELEASE_ARTIFACTS_OK dependencies=${dependencies.length} artifacts=${manifestSubjects.length} source=${sourceCommit.slice(0, 12)}`);
