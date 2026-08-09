# Dependency, SBOM, and build-provenance policy

Status: APPROVED for version 0.1 by `approval_20260809_initial`

## Policy

Dependencies are denied until a specific capability gap is documented and the proposed package is reviewed. Convenience, familiarity, or code-generation preference is not sufficient justification. The standard library and small local code are preferred when they reduce supply-chain exposure without creating a bespoke security risk.

The approved package manager is pnpm 11.5.3 on Node.js 24.16.0 (`UD-002`). One exact `pnpm-lock.yaml` is the only permitted package lockfile.

## Admission record

Every direct runtime, development, build, test, and action dependency MUST have a review record containing:

- exact package identity, version, registry, integrity digest, and dependency class;
- capability supplied and why existing code cannot reasonably supply it;
- rejected alternatives, including no dependency;
- license and compatibility conclusion;
- maintenance signals, release recency, ownership concentration, and deprecation status;
- known-vulnerability review with date and source database;
- transitive dependency count and notable native, binary, or dynamic-loading behavior;
- install, prepare, postinstall, download, telemetry, and network behavior;
- permissions needed at build and runtime;
- removal and rollback plan;
- reviewer and approval identifier.

Unresolved review items keep the dependency denied. Dependencies use exact versions and integrity-checked lockfiles; floating ranges are forbidden in release inputs.

## Execution and update controls

Third-party installation and code execution occur in a disposable environment with no credentials, repository write access limited to intended generated artifacts, and network denied except for an approved registry acquisition step. Install scripts are disabled by default. Any exception requires review of the exact script and resulting files.

Automated updates may propose changes but may not merge them. Each update repeats license, vulnerability, provenance, install-script, tests, and evaluation checks. A compromised or abandoned dependency triggers containment, removal or pin rollback, receipt annotation, and a security review.

## Lockfile and inventory

- Commit one exact lockfile produced by the approved package manager.
- Fail validation when manifests and lockfile disagree, integrity data is absent, or more than one package-manager lockfile exists.
- Generate a dependency inventory separating production, development, bundled, optional, and external-service components.
- Record the runtime, package-manager, operating-system, architecture, and lockfile hashes used for each release build.

## SBOM

Version 0.1 publishes a CycloneDX JSON SBOM for the installed release-candidate dependency graph and a machine-readable source/license inventory. The local generator is versioned in `scripts/generate-release-artifacts.mjs`. The release gate verifies that the SBOM is generated from the locked dependency graph, includes transitive components and hashes where available, and matches the release manifest.

## Build provenance

Each release candidate MUST produce an attestation containing source commit, dirty-worktree state, builder identity class, build definition version, commands, inputs and their hashes, lockfile hash, produced artifact hashes, start/end time, and test/evaluation summaries. Version 0.1 SHOULD use the SLSA provenance statement shape without claiming a SLSA level that the build process has not independently achieved.

Signing infrastructure and public transparency-log publication are DEFERRED pending a later custody- and identity-specific approval. Owner-led release governance is approved, but it does not silently authorize signing keys or transparency publication. Unsigned local provenance remains useful but MUST be labeled unattested by a trusted publisher.

## Continuous checks

The release workflow MUST check:

1. exact lockfile consistency and reproducible clean installation;
2. admitted-dependency records for all direct dependencies;
3. license policy;
4. known vulnerabilities with explicit disposition and expiry for any temporary exception;
5. unexpected install scripts, binaries, network calls, and generated files;
6. secret scan and prohibited private-path scan;
7. SBOM-to-lockfile and provenance-to-artifact consistency;
8. the full deterministic and evaluation gate suite.

No gate may be weakened to admit an update. A temporary exception requires a stable identifier, scope, owner, expiry, compensating control, and human approval.

## Normative recommendation references

The complete metadata is in [`architecture.md`](architecture.md#recommendation-catalog).

| Requirement | Status | Recommendation | Acceptance test |
| --- | --- | --- | --- |
| PL-DEP-001 | REQUIRED | Deny until justified; exact lockfile and full admission review | AT-016 |
| PL-DEP-002 | REQUIRED | Sandbox third-party code without credentials and with denied network | AT-016 |
| PL-SUPPLY-001 | REQUIRED | Generate and verify dependency inventory, SBOM, and release provenance | AT-017 |
| PL-SUPPLY-002 | RECOMMENDED | Use CycloneDX, SPDX-compatible inventory, and SLSA statement shapes | AT-017 |
| PL-ROLLBACK-001 | REQUIRED | Preserve dependency and release rollback inputs | AT-018 |

## Current conclusion

The exact version 0.1 dependency graph is locked in `pnpm-lock.yaml`. Direct core and web dependencies have admission records under `docs/dependencies/`; the generated inventory and CycloneDX SBOM are under `release/`. The clean release-candidate build installed with scripts disabled and the high-severity audit reported no known vulnerabilities. Package-manager selection and owner-led release governance are approved; trusted signing and transparency publication remain explicitly deferred.
