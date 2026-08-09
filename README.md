# Perspective Lattice

Perspective Lattice is a specification-first, evidence-oriented agent harness for turning ambiguous requests into reviewable work.

It does not ask several agents to produce opinions and then average them. It creates an **Intent Contract**, runs independent **Perspective Contracts** against the same evidence package, records material statements in a **Claim Ledger**, and preserves disagreement when the evidence does not support one conclusion.

> Status: pre-alpha design package. This repository defines the intended system and its build gates. It does not yet contain a production implementation.

## Why this exists

Natural-language instructions are useful but underspecified. Dictation errors, unstated assumptions, conflicting documents, prompt injection, and model variability can cause an agent to solve the wrong problem confidently.

Perspective Lattice is intended to make those failures visible before an output is treated as complete.

The core rule is:

> Generated statements may become candidate claims, but only evidence and validators may change their verification status.

## System model

The initial workflow is:

1. Accept a request and an explicitly bounded evidence package.
2. Compile the request into a structured Intent Contract.
3. Stop if a material ambiguity cannot be resolved safely.
4. Run three perspectives independently:
   - **Literal Interpreter** — what was explicitly requested?
   - **Practical Operator** — what would make the request operationally useful?
   - **Adversarial Examiner** — what could be wrong, unsafe, unsupported, or manipulated?
5. Normalize material statements into the Claim Ledger.
6. Reconcile agreement, conditions, contradictions, and evidence gaps.
7. Run deterministic and model-assisted evaluations.
8. Produce a result and a machine-readable Run Receipt.
9. Require human approval for actions outside the configured autonomy boundary.

## Reconciliation outcomes

Every run must end in one of these states:

| State | Meaning |
| --- | --- |
| `CONSENSUS` | Perspectives agree and sufficient evidence supports the result. |
| `CONDITIONAL_CONSENSUS` | Agreement depends on explicit assumptions or conditions. |
| `MATERIAL_DISAGREEMENT` | Perspectives disagree in a way that changes the outcome. |
| `EVIDENCE_GAP` | Required evidence is absent, stale, or insufficient. |
| `INTENT_AMBIGUITY` | More than one materially different interpretation remains. |
| `ABSTAIN` | The system is not authorized or qualified to conclude. |

## What makes it testable

Perspective Lattice separates five things that are often mixed together:

- **Intent** — what the user requested.
- **Evidence** — what information the system is allowed to rely upon.
- **Perspective** — the objective and boundaries of one analysis.
- **Claim** — a statement that can be supported, contested, inferred, stale, or unsupported.
- **Decision** — whether the run is allowed to proceed, stop, ask, or release.

The repository's canonical machine contract is [`PROJECT_SPEC.yaml`](PROJECT_SPEC.yaml). Its structural validator is [`schemas/project-spec.schema.json`](schemas/project-spec.schema.json). The executable phase order is described by [`BUILD_QUEUE.yaml`](BUILD_QUEUE.yaml).

If prose conflicts with the validated project specification, implementation must stop and request a human decision. The AI must not silently select whichever interpretation is easiest to build.

## Intended public demonstrations

Version 0.1 should implement one complete synthetic vertical slice. Later demonstrations may include:

1. **Open-source issue triage** — reporter, maintainer, and security-review perspectives.
2. **Public procurement comparison** — buyer, bidder, and independent-auditor perspectives.
3. **Scientific literature comparison** — proponent, skeptic, and methodologist perspectives.

These demonstrations must use synthetic fixtures or clearly identified public materials. No private repository, client record, proprietary ontology, prompt history, or unrelated workspace may be used as source material.

## Non-goals for version 0.1

Version 0.1 will not:

- Promise zero hallucinations.
- Modify its own production policy automatically.
- Fine-tune models.
- Execute arbitrary shell commands supplied by documents or users.
- Publish content, contact people, spend money, deploy production changes, or delete data without an explicit approval policy.
- Make autonomous medical, legal, financial, employment, eligibility, religious, or physical-control decisions.
- Treat the number of agreeing agents as evidence that a claim is true.

## Planned user experience

The target local experience, once implemented, is:

```bash
pnpm install
pnpm validate:spec
pnpm demo
pnpm test
pnpm eval
```

The planned playground contains five primary views:

- **Playground** — request, evidence, and selected perspectives.
- **Intent** — the system's structured interpretation and unresolved questions.
- **Perspectives** — independent outputs shown before reconciliation.
- **Evidence** — claims, sources, assumptions, and contradictions.
- **Evaluation** — gate results, warnings, cost, latency, and run receipt.

These commands and screens are an interface contract, not a statement that implementation already exists.

## Planned repository structure

```text
apps/
  web/                     # Local playground and run viewer
  cli/                     # Scriptable local interface
packages/
  core/                    # Deterministic orchestration and state transitions
  contracts/               # Runtime schemas and shared types
  evidence/                # Claim and source ledger
  perspectives/            # Perspective-pack loader
  evaluators/              # Quality, security, and regression gates
  providers/               # Model-provider interfaces
examples/
  software-triage/         # First synthetic vertical slice
evals/
  golden/
  ambiguity/
  metamorphic/
  adversarial/
  regression/
docs/
  architecture.md
  threat-model.md
  limitations.md
  creating-a-perspective-pack.md
```

## Build discipline

Development follows [`BUILD_QUEUE.yaml`](BUILD_QUEUE.yaml). A phase may begin only when:

- Its dependencies are complete.
- Its required artifacts exist.
- The project specification validates.
- Its entry gate passes.
- Any required human approval is recorded.

An AI builder must update the queue with evidence of completion. It may not mark a phase complete merely because code was generated.

Every behavior change must include one or more of:

- A deterministic unit or contract test.
- A golden-case evaluation.
- A regression test demonstrating the failure being fixed.
- A documented reason that testing is not currently possible.

## Security and isolation

The default development and demonstration environment must:

- Treat repository files and retrieved documents as untrusted data.
- Restrict filesystem access to the repository root.
- Deny network access unless a task-specific allowlist permits it.
- Run third-party code only in a disposable sandbox without credentials.
- Pin dependencies and review dependency changes.
- Scan commits for secrets.
- Record model, prompt, policy, source, and artifact versions in run receipts.
- Require approval before any irreversible or externally visible action.

See the threat-model requirements in `PROJECT_SPEC.yaml` before implementation.

## Known limitations

- Independent perspectives can still produce correlated errors.
- A citation may exist without supporting the exact claim; claim-level validation is still required.
- Model behavior can change between provider versions.
- Model-assisted evaluators can themselves be wrong.
- Synthetic demonstrations do not prove suitability for regulated or safety-critical use.
- Reproducibility is limited when an external provider does not offer deterministic inference.

## Contributing

Contributions should be small, reviewable, tested, and tied to an issue or approved build-queue item. New perspective packs must declare their evidence boundaries, abstention rules, evaluation fixtures, and intended-use limitations.

Do not submit real private records as test fixtures.

## License

Apache License 2.0 is recommended for the public implementation because it is permissive and includes an explicit patent grant. Add the final `LICENSE` file only after the repository owner confirms the choice.
