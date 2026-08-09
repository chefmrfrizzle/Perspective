# Contributing

Perspective Lattice welcomes small, public, reviewable contributions that preserve its evidence and permission boundaries.

## Before opening a change

1. Read `PROJECT_SPEC.yaml`, `BUILD_QUEUE.yaml`, `docs/data-boundaries.md`, and `docs/architecture.md`.
2. Use only synthetic or clearly licensed public fixtures. Never include client records, credentials, proprietary prompts, private repositories, or unrelated workspace material.
3. Open an issue for a material contract, policy, dependency, or architecture change. Record unresolved choices as `DECISION_REQUIRED`; do not guess.

## Local checks

Use Node.js 24.16.0 and pnpm 11.5.3, then run:

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm validate:spec
pnpm format:check
pnpm typecheck
pnpm test
pnpm eval
pnpm build:web
pnpm --filter @perspective-lattice/web test
pnpm audit --audit-level high
```

Every behavior change needs a deterministic unit/contract test, a golden or adversarial evaluation, or a documented reason testing is not possible. A fixed failure needs a minimal regression case. Never weaken a gate merely to make a test pass.

## Pull requests

Describe the requirement identifier, decision status, purpose, alternative considered, principal risk, verification method, and affected acceptance test. Call out contract/version changes and include a compatible migration or an explicit breaking-change note. Dependency changes require an admission record under `docs/dependencies/`, exact lockfile updates, license review, vulnerability disposition, and SBOM regeneration.

Do not claim hallucinations are eliminated or that consensus proves truth. Preserve the rule that only evidence and validators can assign `SUPPORTED`.
