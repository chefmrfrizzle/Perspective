# ADR 0001: Deterministic, contract-first lattice with isolated perspectives

- Status: ACCEPTED
- Date: 2026-08-09
- Decision owners: repository owner and maintainers
- Scope: version 0.1 architecture
- Supersedes: none
- Requirement: PL-ADR-001

## Context

Perspective Lattice must turn ambiguous requests into evidence-linked, reviewable outputs while preserving disagreement and stopping on unsafe ambiguity. Its specification requires structured intent, independent perspectives, claim-level evidence, bounded execution, deterministic gates, approval boundaries, evaluations, and a receipt for every run. It explicitly forbids majority agreement from acting as evidence and forbids unsupported claims from silently becoming supported.

Model inference is probabilistic and cannot safely own permissions, verification transitions, release state, or audit history. The initial demonstration must also be reproducible offline with synthetic data.

## Decision

Adopt a contract-first architecture with a deterministic orchestration core as the sole run-state writer.

1. Every stage exchanges versioned runtime contracts.
2. Intent is compiled and deterministically gated before analysis.
3. Perspective workers execute against the same immutable request/evidence package in isolated contexts and submit behind a barrier.
4. Generated material creates candidate claims only. Deterministic transition validation guards `SUPPORTED`.
5. Sources are content-hash-bound; contradictions and original results are preserved.
6. Reconciliation emits exactly one canonical state and cannot use majority as evidence.
7. Permissions, budgets, approvals, evaluation precedence, release, receipts, replay, and rollback are enforced outside generative models.
8. A mock provider is the mandatory test and demonstration baseline. Any real provider is an optional approved adapter.
9. Filesystem and network access are deny-by-default. Dependencies are deny-until-justified.
10. Version 0.1 proves one synthetic issue-triage vertical slice through a local CLI and playground.

The accepted decisions use Apache-2.0, pnpm 11.5.3 on Node.js 24.16.0, a mock-only v0.1, ephemeral export-only receipts, owner-led governance for `chefmrfrizzle/Perspective`, and three domain workers mapped to the generic objectives.

## Alternatives considered

### One general-purpose agent

Rejected because intent, evidence, permissions, and verification would be entangled in one opaque context, making state transitions and failures hard to test or replay.

### Unrestricted multi-agent debate followed by a vote

Rejected because early sharing undermines independence and voting can launder correlated error into apparent truth.

### Reconciler-owned verification

Rejected because a generative reconciler could promote its own unsupported synthesis. Verification transitions belong to validators and the deterministic core.

### Database-first and provider-first implementation

Deferred because neither persistence nor provider has human approval, and both would add infrastructure before the contract and mock path are proven.

### Web-only workflow

Rejected because an independently scriptable CLI and offline evaluation path are necessary for reproducibility and assurance.

## Consequences

Positive consequences include explicit authority, testable state transitions, conservative failure behavior, independently inspectable perspectives, offline reproducibility, and detailed provenance. Negative consequences include more schemas, event/version management, user-visible abstentions, extra latency and cost for independent workers, and the need to maintain fixtures and migrations. Model correlation and validator fallibility remain residual risks.

## Verification

Acceptance tests `AT-001` through `AT-024` in [`../architecture.md`](../architecture.md#acceptance-test-catalog) verify the decision. Phase 2 must implement contracts before orchestration; later phases may not weaken these boundaries.

## Approval and supersession

This ADR was accepted by `approval_20260809_initial` after:

- `UD-001` through `UD-006` have human approval records;
- Phase 0 and Phase 1 artifacts are approved;
- the canonical spec and schema are compiled and validated without unresolved material conflicts; and
- the build queue truthfully records the gate evidence.

Any change to claim-support rules, perspective independence, authority, permission enforcement, evidence boundary, receipt completeness, or deterministic gate precedence requires a superseding ADR and regression evidence.
