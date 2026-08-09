# Perspective Lattice

Perspective Lattice is a specification-first, evidence-oriented agent harness for turning ambiguous requests into reviewable work. It compiles an Intent Contract, runs three isolated perspectives against the same immutable evidence package, reconciles their results without hiding disagreement, and exports a hash-bound Run Receipt.

> Status: version 0.2 pre-alpha. The deterministic assurance baseline remains mock-only and offline; the private web product adds an optional, authenticated, strictly cost-capped OpenAI decision review. It is not suitable for safety-critical or regulated decisions.

The invariant is simple: generated statements may become candidate claims, but only evidence and deterministic validators can assign `SUPPORTED`. Consensus is context, never proof.

## Try it locally

Prerequisites are Node.js 24.16.0 and pnpm 11.5.3.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm validate:spec
pnpm demo
pnpm test
pnpm eval
```

Explore the CLI:

```bash
pnpm cli -- scenarios
pnpm cli -- run disagreement
pnpm cli -- receipt consensus
```

Run the local review playground:

```bash
pnpm build:web
pnpm --filter @perspective-lattice/web dev
```

The local CLI retains six deterministic golden reconciliation states: `CONSENSUS`, `CONDITIONAL_CONSENSUS`, `MATERIAL_DISAGREEMENT`, `EVIDENCE_GAP`, `INTENT_AMBIGUITY`, and `ABSTAIN`. The private web product accepts a real decision and bounded supporting material. Live runs require hosted `OPENAI_API_KEY` and `USAGE_HASH_SALT` secrets; responses set `store: false`, product content is not persisted, and a review record exists only when explicitly downloaded.

## How a run works

1. Compile the request into a versioned Intent Contract.
2. Stop if material ambiguity remains.
3. Seal the same request and evidence hashes for three independent workers: issue reporter/literal interpreter, repository maintainer/practical operator, and security reviewer/adversarial examiner.
4. Normalize statements into claims and admit sources by content hash.
5. Allow only the evidence ledger and validators to change claim status.
6. Preserve conditions, contradictions, evidence gaps, abstentions, and original worker results.
7. Apply deterministic release gates and emit a replayable Run Receipt.

The deterministic state machine is the sole run-state writer. Budgets cover calls, tools, tokens, time, retries, and cost; exhausted limits stop new work and produce a partial receipt.

## Repository map

```text
apps/cli/                    scriptable interface
apps/web/                    static review playground
packages/contracts/          versioned runtime contracts and validators
packages/core/               state machine, budgets, receipts, mock provider boundary
packages/evidence/           claim/source ledger and support transitions
packages/perspectives/       isolated worker contracts and sealing barrier
packages/evaluators/         adversarial and release evaluations
examples/software-triage/    synthetic end-to-end demonstration
evals/                       fixtures and regression baselines
docs/                        architecture, boundaries, threats, decisions, limitations
release/                     SBOM, dependency inventory, provenance, sample receipt
```

`PROJECT_SPEC.yaml` is canonical, `schemas/project-spec.schema.json` validates its structure, and `BUILD_QUEUE.yaml` records phase evidence. If prose and the validated specification conflict, implementation stops for a recorded human decision.

## Assurance and release gates

The mandatory local gate covers specification validation, formatting policy, type checking, unit and contract tests, six golden states, ambiguity and metamorphic cases, prompt injection, memory poisoning, privacy, permissions, cost, replay, CLI behavior, playground build checks, dependency audit, and source-to-artifact reproduction.

See [EVALS.md](EVALS.md), [SECURITY.md](SECURITY.md), [docs/limitations.md](docs/limitations.md), and [release_manifest.json](release_manifest.json). The CycloneDX SBOM and local unsigned provenance statement are under `release/`.

## Security boundaries

The default test path is repository-scoped, mock-only, credentialless, and network-free. The authenticated product path permits only the cost-capped OpenAI endpoint and exact approved public-source hosts. Evidence is untrusted data and cannot grant capabilities. Filesystem escape, symlink escape, stale or replayed approval, poisoned memory, and receipt-secret cases are deterministic test fixtures.

These controls reduce risk; they do not eliminate hallucinations, prove evidence completeness, secure a compromised host, or guarantee that a supported claim is true.

## Contributing and governance

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [GOVERNANCE.md](GOVERNANCE.md). Changes must remain small, testable, linked to stable requirement and acceptance-test identifiers, and within the public-data boundary. Never submit private records, credentials, proprietary prompts, or unrelated workspace material as fixtures.

## License

Apache License 2.0. See [LICENSE](LICENSE).
