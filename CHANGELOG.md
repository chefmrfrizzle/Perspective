# Changelog

All notable changes are documented here. The project follows semantic versioning for published artifacts, with explicit pre-alpha compatibility warnings.

## 0.2.0-pre.1 - 2026-08-09

### Added

- Plain-language decision-review product for founders, maintainers, product leads, and small teams.
- Real OpenAI Responses API adapter using three isolated `gpt-5-mini-2025-08-07` calls and deterministic reconciliation.
- Text, text-document, approved-link, and public GitHub README inputs with strict size and network boundaries.
- Private-site authentication, usage-only D1 quota storage, content-free operational monitoring, security headers, and downloadable review records.
- $0.02 run reservation, $0.25 per-user daily budget, three-runs-per-ten-minutes rate limit, provider timeout, and provider-storage opt-out.
- GitHub Actions verification gate and main-branch protection policy.

### Changed

- Replaced architecture terminology in the primary interface with one recognizable flow: bring a decision, add what you know, and receive a clear next move.

### Limitations

- Live AI remains inactive until the owner supplies a project-scoped OpenAI key through hosted secret management.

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
