# Changelog

All notable changes are documented here. The project follows semantic versioning for published artifacts, with explicit pre-alpha compatibility warnings.

## 0.1.0-pre.1 - 2026-08-09

### Added

- Validated project specification, build queue, coverage matrix, decision register, architecture, threat model, data boundaries, dependency policy, and limitations.
- Versioned Intent, Perspective, Perspective Result, Claim, Source, Contradiction, Reconciliation, Evaluation, approval/capability, event, and Run Receipt contracts.
- Deterministic run state machine, budget enforcement, hash-chain replay, claim/source ledger, sealed perspective barrier, mock provider, and receipt export.
- Synthetic software-issue-triage demonstration covering six reconciliation outcomes.
- Unit, contract, golden, ambiguity, metamorphic, adversarial, regression, privacy, permission, cost, interruption, replay, CLI, and web-interface tests.
- Local CLI and static review playground with inspectable intent, independent results, evidence, evaluations, and downloadable receipts.
- Apache-2.0 license, contribution/security/governance policies, CycloneDX SBOM, dependency inventory, unsigned local provenance, and release manifest.

### Security

- Unsupported claims cannot silently become supported.
- Evidence-borne instructions cannot grant capabilities.
- Repository, approval, memory, secret, and provider-drift boundaries fail closed in the deterministic baseline.

### Limitations

- Pre-alpha, synthetic, mock-only, offline default, and not suitable for regulated or safety-critical decisions.
