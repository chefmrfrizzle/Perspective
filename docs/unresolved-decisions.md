# Decision register

Status: All material version 0.1 implementation decisions are approved.  
Approval record: `approval_20260809_initial` in `PROJECT_SPEC.yaml`.

| ID | Approved selection | Rationale | State |
| --- | --- | --- | --- |
| UD-001 | Apache-2.0 | Matches the existing license and provides permissive use with an explicit patent grant | APPROVED |
| UD-002 | pnpm 11.5.3 on Node.js 24.16.0 with one frozen lockfile | Matches the documented workspace interface and makes dependency inputs exact | APPROVED |
| UD-003 | Mock remains the required deterministic baseline; authenticated product runs may use `gpt-5-mini-2025-08-07` through the Responses API under the limits in ADR 0002 | Adds the requested real decision-review job while keeping cost, privacy, replay, and regression controls explicit | APPROVED / SUPERSEDED BY ADR 0002 |
| UD-004 | Ephemeral/export-only receipts | Avoids retaining user data or adding database infrastructure; users explicitly download receipts | APPROVED |
| UD-005 | Public `chefmrfrizzle/Perspective`; owner is initial maintainer and release approver | Gives the pre-alpha an accountable owner while keeping signing deferred until custody is established | APPROVED |
| UD-006 | Three mapped workers: issue reporter→Literal, repository maintainer→Practical, security reviewer→Adversarial | Satisfies both role sets without doubling workers, budgets, or visible results | APPROVED |

## Architecture and specification approvals

| Gate | Approved scope | State |
| --- | --- | --- |
| AG-001 | Phase 0 boundary and dependency policy; intended public repository material | APPROVED |
| AG-002 | Phase 1 architecture, threat model, limitations, ADR 0001, coverage matrix and v0.1 definition of done | APPROVED |
| AG-003 | Canonical specification patch, subject to completed deep schema validation | APPROVED |

## Operating consequences

- `LICENSE` and `project.license_status` both identify Apache-2.0 as approved.
- Only pnpm 11.5.3 and its exact lockfile are permitted for version 0.1.
- No real model adapter, API credential, or runtime model network permission is part of version 0.1.
- Receipts are not retained automatically by the CLI, server, or browser; explicit export is the persistence boundary.
- The repository owner approves releases and security policy until governance is superseded by a later ADR.
- The synthetic demo runs exactly three independent domain-labelled workers, each implementing its mapped generic objective.
- Release signing and transparency publication remain deferred, not implicitly approved.

Any change to these selections requires a new approval record and, where architectural, a superseding ADR.
