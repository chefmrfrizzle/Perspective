# Version 0.1 definition of done

Status: COMPLETE for the `0.1.0-pre.1` release candidate

Version 0.1 is complete only because each required item below has durable evidence. Generated code, a happy path, or agreement among workers is not completion evidence.

## Governance and specification

- [x] UD-001 through UD-006 and AG-001 through AG-003 have exact approval records (`AT-022`).
- [x] The canonical spec and closed schema validate with 36 requirements, 24 acceptance tests, and zero unresolved material decisions (`AT-001`).
- [x] ADR 0001 is accepted and the build queue records ordered phase evidence.

## Contracts, core, and evidence

- [x] All required runtime contracts and fail-closed validators exist with valid and invalid fixtures (`AT-011`).
- [x] The deterministic state machine is the sole state writer and rejects invalid, duplicate, missing, mutated, and out-of-order events (`AT-018`).
- [x] Generated output, confidence, and consensus cannot assign `SUPPORTED`; evidence prerequisites and forbidden transitions are tested (`AT-007`).
- [x] Call, tool, token, time, retry, and cost limits stop new work without consuming the rejected operation and produce a partial receipt (`AT-009`, `AT-020`, `AT-021`).
- [x] Identical sealed request/evidence hashes, perspective isolation, source resolution, contradictions, and original worker results are preserved (`AT-004`, `AT-006`, `AT-008`).

## Assurance and demonstration

- [x] Unit, contract, six-state golden, ambiguity, metamorphic, adversarial, regression, privacy, permission, cost, interruption, replay, CLI, and web tests pass (`AT-002` through `AT-021`).
- [x] The deterministic matrix reports 8/8 passing cases and zero critical failures.
- [x] The synthetic issue-triage demo is mock-only, offline at runtime, credentialless, zero-cost, and exports a valid receipt (`AT-012`).
- [x] The CLI and playground expose intent, independent perspectives, evidence/contradictions, evaluations, limitations, reconciliation, and receipts (`AT-014`, `AT-015`, `AT-024`).
- [x] Keyboard focus, labels, receipt export, stopped/empty states, and narrow-layout controls have basic automated checks; no browser storage contains provider secrets or authoritative state.

## Security, supply chain, and release

- [x] Repository/symlink escape, embedded instruction, memory poisoning, approval replay, secret canary, and provider drift cases fail closed with zero critical failures (`AT-002` through `AT-004`, `AT-010`, `AT-019`).
- [x] Exact package/runtime versions, a frozen lockfile, direct dependency admission records, installed dependency license inventory, high-threshold audit, and install-without-scripts evidence exist (`AT-016`).
- [x] CycloneDX SBOM, local unsigned SLSA-shaped provenance, manifest, sample receipt, and artifact hashes reconcile (`AT-017`).
- [x] A fresh local clone reproduced install, spec validation, formatting, typecheck, 34 tests, 8 evaluations, 3 web tests, audit, web build, and all eight compared release/web artifact hashes (`AT-023`).
- [x] README, security, contribution, governance, evaluation, changelog, limitation, decision, rollback, and release documents match actual version 0.1 behavior.
- [x] Documentation and interfaces make no zero-hallucination, guaranteed-correctness, or safety-critical-suitability claim (`AT-024`).
- [x] `approval_20260809_complete_all_prompts` authorizes the exact remaining phase, repository update, and demonstration publication.

Trusted publisher signing is deferred and the provenance is explicitly labeled unsigned local. Real providers, durable receipt storage, automatic learning, arbitrary command execution, and autonomous external actions remain outside version 0.1.

## Terminal release result

No mandatory item is missing, no critical failure remains, every supported source resolves, unsupported claims cannot become supported, no permission excess was detected, rollback inputs are pinned, limitations are visible, and no material decision remains unresolved.
