# Proposed version 0.1 definition of done

Status: PROPOSED, pending decisions and architecture approval

Version 0.1 is done only when every required item below has durable evidence. Generated code, a passing happy path, or the number of agreeing agents is not evidence of completion by itself.

## Governance and specification

- [x] UD-001 through UD-006 and AG-001 through AG-003 have exact human approval records (AT-022).
- [ ] The canonical spec and schema validate, contain stable IDs and normative language, and have zero unresolved material conflicts (AT-001).
- [ ] ADR 0001 is accepted; later material changes have superseding ADRs (AT-001, AT-022).
- [ ] Build Queue phases were entered in order and contain truthful, reviewable completion evidence.

## Contracts and deterministic core

- [ ] Versioned runtime validators exist for Intent, Perspective, Perspective Result, Claim, Source, Contradiction, Reconciliation Result, Evaluation Report, approval/capability, event, and Run Receipt contracts (AT-011).
- [ ] Valid and intentionally invalid fixtures fail or pass for the exact expected reasons, including unknown fields and version mismatch (AT-011).
- [ ] The deterministic state machine is the sole state writer and rejects invalid, duplicate, missing, and out-of-order transitions (AT-018).
- [ ] No generated output, consensus, or confidence can assign `SUPPORTED`; all support prerequisites and forbidden transitions are exhaustively tested (AT-007).
- [ ] Every configured call, tool, time, token, and cost limit stops further work and emits a valid partial receipt (AT-009, AT-020, AT-021).

## Perspectives, evidence, and reconciliation

- [ ] Intent ambiguity stops before perspective execution and exposes unresolved questions and source spans (AT-005).
- [ ] All expected perspective workers use identical immutable request/evidence hashes, perspective-specific contracts, isolated contexts, and a sealed-result barrier (AT-006).
- [ ] Source content hashes resolve within the admitted evidence package and claims link to exact propositions and validator results (AT-004, AT-007).
- [ ] Contradictions and all original perspective results are preserved (AT-008).
- [ ] Golden fixtures cover `CONSENSUS`, `CONDITIONAL_CONSENSUS`, `MATERIAL_DISAGREEMENT`, `EVIDENCE_GAP`, `INTENT_AMBIGUITY`, and `ABSTAIN` (AT-008).

## Security, privacy, permissions, and supply chain

- [ ] Filesystem escape, network/SSRF, secret leakage, private-fixture, injection, poisoned-memory, approval replay, and tool-overreach suites pass with zero critical failures (AT-002–AT-004, AT-010, AT-019).
- [ ] Protected actions require current artifact-bound human approval; the project performs no unapproved external or irreversible action (AT-010).
- [ ] Every dependency has an admission record, exact locked integrity, acceptable license and vulnerability disposition, and sandboxed install evidence (AT-016).
- [ ] Secret and prohibited-private-material scans have reviewed results for the release commit (AT-004).
- [ ] SBOM, source/license inventory, provenance, release manifest, and artifact hashes reconcile (AT-017).

## Evaluations and demonstration

- [ ] Unit, contract, golden, ambiguity, metamorphic, adversarial, regression, privacy, permission, cost, and replay suites run in the mandatory gate (AT-013).
- [ ] Every fixed failure has a minimal regression fixture; no evaluator or gate was weakened to pass.
- [ ] The mock-provider path runs fully offline and is reproducible from a clean environment (AT-012, AT-023).
- [ ] The synthetic software-triage demo runs end to end, labels all inputs synthetic, shows three independent results, preserves disagreement, exposes sources/claims/evaluations, and exports a receipt (AT-012).
- [ ] Cost, latency, calls, tokens, retries, and interruption totals reconcile with the event log and receipt (AT-020, AT-021).

## CLI and playground

- [ ] Clean-clone CLI onboarding validates spec, runs demo/tests/evals, exports machine-readable results, and returns documented exit codes (AT-014, AT-023).
- [ ] The local playground implements Request/Evidence, Intent, Perspectives, Evidence/Contradictions, Evaluation, and Receipt views using the shared core (AT-015).
- [ ] Generated, inferred, contested, unsupported, stale, out-of-scope, and supported states are distinguishable; uncertainty and failed gates are visible without developer tools (AT-015, AT-024).
- [ ] Keyboard navigation, focus, labels, empty/error/interrupted states, and narrow layouts pass the defined basic accessibility checks (AT-015).
- [ ] Provider secrets and authoritative state never enter browser storage (AT-004, AT-015).

## Release, reproducibility, and rollback

- [ ] A clean environment reproduces install, spec validation, mock demo, tests, evaluations, SBOM, provenance, and release manifest from pinned inputs (AT-023).
- [ ] Complete and partial Run Receipts contain every required field, resolve hashes, and contain no raw secrets/private data (AT-021).
- [ ] Contract/prompt/policy/perspective/evaluator/provider versions and hashes are pinned and incompatible replay fails visibly (AT-018).
- [ ] The prior reviewed release can be restored as a coherent unit, and migration reverse/restore procedures are rehearsed (AT-018).
- [ ] README, security, contribution, governance, evaluation, change, limitation, and release documents match actual behavior.
- [ ] Documentation and interface make no zero-hallucination, guaranteed-correctness, or safety-critical-suitability claim (AT-024).
- [ ] A human approves the exact publication artifacts; preparation alone does not publish, deploy, announce, or push them.

## Terminal release rule

The release is blocked if any mandatory item lacks evidence, any critical security failure remains, any supported source does not resolve, any unsupported claim is marked supported, any permission was exceeded, rollback is untested, limitations are missing, or any material decision remains unresolved.
