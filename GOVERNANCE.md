# Governance

Perspective Lattice uses owner-led governance for version 0.1. The repository owner, `chefmrfrizzle`, is the initial maintainer and release approver.

## Decision rights

- Contributors may propose issues and pull requests.
- Maintainers decide merge readiness, release scope, security response, and dependency admission.
- The repository owner approves material architecture, public release, governance changes, and any expansion of data, network, secret, provider, or autonomous-action boundaries.
- Security-sensitive reports are handled privately until a coordinated disclosure is safe.

Material choices are recorded in architecture decision records. Unknown material choices remain `DECISION_REQUIRED`; implementation stops instead of silently selecting an option. A later decision supersedes an earlier ADR rather than rewriting history.

## Change classes

- Patch: compatible fixes, tests, documentation, and hardening.
- Minor: compatible contract fields, perspective packs, or interfaces.
- Major: incompatible contract, policy, receipt, or trust-boundary changes.

Pre-alpha releases may change quickly, but incompatible changes must still fail visibly through version checks and release notes.

## Release and rollback

A release requires the mandatory gates in `EVALS.md`, a clean reproduction, reconciled SBOM/provenance/manifest, zero unresolved material decisions, and approval bound to the exact publication artifacts. Rollback restores a reviewed Git tag and its lockfile, contracts, policies, prompts, evaluators, fixtures, and web artifacts as one coherent unit. External effects already approved and performed cannot be undone by a repository rollback.

Governance changes use the same review and approval path as architecture changes.
