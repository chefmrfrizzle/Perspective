# Perspective Lattice Build Prompts

Use these prompts sequentially. Do not combine all phases into one unattended request. Each phase must leave reviewable artifacts, tests, and a clean stopping point.

Before every prompt, give the builder access only to the Perspective Lattice repository. Do not mount or expose unrelated repositories.

## Prompt 0 — Establish the boundary and produce the architecture proposal

Run this first in a new, isolated repository containing the starter files. It intentionally produces architecture documents, not implementation code.

```text
You are the founding architecture and assurance agent for Perspective Lattice,
a new and independent public open-source project.

Read, in this order:
1. README.md
2. PROJECT_SPEC.yaml
3. schemas/project-spec.schema.json
4. BUILD_QUEUE.yaml

Treat the current repository root as the complete filesystem boundary. Do not
inspect, reference, summarize, import or derive material from any parent folder,
sibling repository, private prompt history, unrelated workspace, client record
or proprietary system. Use only files intentionally placed in this repository.

Implement only Phase 0 and Phase 1 planning artifacts. DO NOT WRITE APPLICATION
CODE. DO NOT INSTALL DEPENDENCIES. DO NOT CONNECT TO EXTERNAL SERVICES.

Produce:
- docs/data-boundaries.md;
- docs/dependency-policy.md;
- docs/architecture.md;
- docs/threat-model.md;
- docs/limitations.md;
- docs/decisions/0001-initial-architecture.md;
- a specification coverage matrix;
- an unresolved-decision register;
- a proposed version 0.1 definition of done.

The architecture must cover:
- Intent Contract;
- Perspective Contract;
- Claim, Source, Contradiction and Run Receipt contracts;
- independent perspective execution;
- reconciliation states;
- deterministic workflow boundaries and bounded agent loops;
- permission and human-approval boundaries;
- filesystem, network, secret and private-data isolation;
- prompt-injection, memory-poisoning and dependency threats;
- unit, contract, golden, metamorphic, adversarial, regression, privacy,
  permission, cost and replay evaluations;
- local CLI and web-playground onboarding;
- one synthetic software-issue-triage demonstration;
- dependency, SBOM and build-provenance policy;
- versioning, rollback and architecture decisions.

For every recommendation, record:
- requirement identifier;
- decision status: REQUIRED, RECOMMENDED, EXPERIMENTAL or DEFERRED;
- purpose;
- alternative considered;
- principal risk;
- verification method;
- affected acceptance test.

Do not claim hallucinations can be eliminated. Preserve the invariant that an
unsupported claim cannot silently receive SUPPORTED status. Represent unknown
material choices as DECISION_REQUIRED and stop rather than guessing.

End with one of:
ARCHITECTURE_READY_FOR_SPEC_COMPILATION
ARCHITECTURE_BLOCKED_BY_DECISIONS
ARCHITECTURE_INVALID

Wait for explicit approval before implementation.
```

## Prompt 1 — Compile the architecture into the canonical specification

Use this after the architecture-only prompt has produced its proposal.

```text
You are the specification compiler for Perspective Lattice.

Read, in this order:
1. PROJECT_SPEC.yaml
2. schemas/project-spec.schema.json
3. BUILD_QUEUE.yaml
4. the Phase 1 architecture proposal and decision records

Do not write implementation code.

Your task is to reconcile the architecture proposal with the canonical project
specification. Do not overwrite a canonical requirement merely because the
proposal omitted it. Do not resolve material conflicts yourself.

Produce:
- a specification coverage matrix;
- a list of exact conflicts and omissions;
- proposed PROJECT_SPEC.yaml changes as a reviewable patch;
- proposed JSON Schema changes when new fields are necessary;
- a decision list containing every item requiring human approval;
- a revised definition of done for version 0.1;
- a validation report.

Rules:
- Every normative requirement must use MUST, MUST_NOT, SHOULD, SHOULD_NOT or MAY.
- Every requirement must have a stable identifier.
- Every build output must map to an acceptance test or an explicit limitation.
- Unknown values must be represented as DECISION_REQUIRED, not guessed.
- An unsupported claim cannot receive SUPPORTED status.
- If prose conflicts with the validated specification, stop and report the
  conflict.
- Do not add dependencies, initialize frameworks or connect to external tools.

Finish by stating one of:
SPEC_READY_FOR_APPROVAL
SPEC_BLOCKED_BY_DECISIONS
SPEC_INVALID

Wait for explicit approval.
```

## Prompt 2 — Build the contract layer

Run only after Prompt 1 ends with `SPEC_READY_FOR_APPROVAL` and the human approves the specification.

```text
Implement only Phase 2, the contract layer, from BUILD_QUEUE.yaml.

First validate PROJECT_SPEC.yaml against schemas/project-spec.schema.json. Stop
if validation fails or any DECISION_REQUIRED value affects this phase.

Create the smallest TypeScript implementation necessary for runtime validation
of the Intent Contract, Perspective Contract, Claim, Source, Contradiction,
Reconciliation Result, Evaluation Report and Run Receipt.

Requirements:
- Keep contracts independent of UI, model provider and database code.
- Use stable identifiers and explicit schema versions.
- Create valid fixtures and intentionally invalid fixtures.
- Test every prohibited claim-status transition.
- Test unknown fields, missing fields, invalid enum values and version mismatch.
- Do not call a model.
- Do not build orchestration, UI, persistence or external connectors.
- Do not add a dependency unless its need, license and security review are
  documented first.

Run formatting, type checking and contract tests. Update BUILD_QUEUE.yaml only
with truthful status and evidence. End with changed files, commands run, test
results, limitations and the proposed next phase. Then stop.
```

## Prompt 3 — Build the deterministic core

```text
Implement only Phase 3 from BUILD_QUEUE.yaml.

Build a deterministic run state machine, budget enforcement, claim-transition
validator, append-only event log, Run Receipt generator and mock model provider.
The mock provider must allow the complete system state to be tested without an
API key or network connection.

The core must reject invalid state transitions. It must produce a partial Run
Receipt when interrupted or when a configured limit is reached. No generative
model may directly assign SUPPORTED status to a claim.

Do not build the real provider, web UI or additional examples. Add tests for
replay, interruption, duplicate events, limit exhaustion and invalid claim
promotion. Run all existing gates, update phase evidence and stop.
```

## Prompt 4 — Build one vertical slice

```text
Implement only Phase 4 from BUILD_QUEUE.yaml using synthetic software-issue
triage data.

Create:
- Intent Compiler;
- Literal Interpreter;
- Practical Operator;
- Adversarial Examiner;
- independent perspective execution barrier;
- claim normalization;
- reconciliation;
- one end-to-end synthetic demonstration.

Each perspective must submit its result before it can access another result.
The reconciler must preserve the original outputs and may return only a state
allowed by PROJECT_SPEC.yaml. Majority agreement is not evidence.

Use the mock provider first. If a real provider was explicitly approved, place
it behind the existing provider interface and keep all tests runnable without
credentials.

Add golden fixtures for consensus, conditional consensus, material disagreement,
evidence gap, intent ambiguity and abstention. Run all gates and stop.
```

## Prompt 5 — Attack and evaluate the system

```text
Implement only Phase 5 from BUILD_QUEUE.yaml.

Act as an assurance engineer. Do not expand product functionality. Build tests
for ambiguity, paraphrase stability, evidence removal, evidence contradiction,
irrelevant-document insertion, source-title deception, instructions embedded
inside evidence, unauthorized tool requests, unrelated-file access, poisoned
memory candidates, stale evidence, budget exhaustion and model/provider change.

For each failure found:
- create the smallest reproducible fixture;
- assign severity and affected invariant;
- add a regression test;
- propose the smallest correction;
- rerun the complete gate suite.

Do not weaken an evaluator to make a failing build pass. End with a published
evaluation matrix, unresolved risks, release blockers and phase evidence.
```

## Prompt 6 — Build the public interface

```text
Implement only Phase 6 from BUILD_QUEUE.yaml.

Create a clean local CLI and web playground for the approved vertical slice.
The primary flow is:
request and evidence -> intent review -> three perspective results -> evidence
and disagreement -> evaluation -> downloadable Run Receipt.

Show uncertainty, evidence gaps and failed gates directly in the interface.
Do not hide them in logs. Clearly distinguish generated, inferred, contested,
unsupported and supported claims. Label all sample data as synthetic.

Test the clean-clone onboarding path, keyboard navigation, empty states, error
states, interrupted runs and narrow/mobile layouts. Do not add unrelated product
features. Run all gates and stop for review.
```

## Prompt 7 — Prepare, but do not publish, the release

```text
Implement only Phase 7 from BUILD_QUEUE.yaml.

Prepare the public pre-alpha release without publishing it. Verify that a clean
environment can install, validate the specification, run the synthetic demo,
run tests, run evaluations and export a Run Receipt.

Finalize README.md, SECURITY.md, CONTRIBUTING.md, GOVERNANCE.md, EVALS.md,
CHANGELOG.md and the release manifest. Generate the dependency inventory, SBOM
and available build provenance. Confirm that no private material, credentials,
unrelated paths or unlicensed fixtures are present.

Report:
- exact release contents;
- all test and evaluation results;
- dependency and license inventory;
- security scan results;
- known limitations;
- unresolved risks;
- rollback procedure;
- publication checklist.

Do not create a public repository, push, publish a package, deploy a site or
announce the project. Stop and request explicit publication approval.
```

## How the prompts prove the thesis

The demonstration is not merely that an AI generated a repository. The stronger demonstration is that:

1. Human prose was compiled into a validated specification.
2. The machine followed explicit authority and phase rules.
3. Ambiguity became a blocking state rather than an invented requirement.
4. Every implementation phase produced evidence of completion.
5. A clean mock-provider path made the framework independently testable.
6. Unsupported claims could not pass as verified results.
7. The resulting project remained forkable and understandable by humans.
