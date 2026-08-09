# Prompt 1 specification compilation report

Status: reviewable proposal; canonical files are unchanged  
Terminal result: `SPEC_READY_FOR_APPROVAL`; subsequently approved by `approval_20260809_initial`

## Inputs read in required order

1. `PROJECT_SPEC.yaml`
2. `schemas/project-spec.schema.json`
3. `BUILD_QUEUE.yaml`
4. `docs/architecture.md` and `docs/decisions/0001-initial-architecture.md`

No implementation code, dependency, framework, external tool connection, or canonical-spec overwrite was performed.

## Exact conflicts

| ID | Authorities/material | Conflict | Required resolution |
| --- | --- | --- | --- |
| P1-C-001 | `project.license_status`, README license instruction, checked-in `LICENSE` | The canonical spec says the license is undecided; README says to add the final file only after confirmation; Apache-2.0 text is already present | UD-001 must explicitly approve Apache-2.0, choose another license, or remove the file pending decision |
| P1-C-002 | `perspectives.initial`, `initial_demo.perspectives`, README workflow/demo | The generic roles are Literal/Practical/Adversarial while the demo roles are Reporter/Maintainer/Security; worker mapping and count are unspecified | UD-006 must approve a mapping, two-layer execution, or another exact design before Phase 4 |
| P1-C-003 | README pnpm command interface, human decision `package_manager` | Planned commands imply pnpm but the canonical decision remains open | UD-002 must select the manager and version policy before Phase 2 |
| P1-C-004 | Public GitHub URL and public-project intent, human decision `repository_host` | Repository existence and public intent do not name ownership, merge/release approval, signing custody, or governance | UD-005 must approve exact governance before release authority exists |
| P1-C-005 | User request to build subsequent work, canonical Build Queue and approvals | The task request asks to continue, while higher-authority spec/queue gates forbid implementation before decisions and approval | Stop after Prompt 1 and request decisions/approval; do not begin Phase 2 |

## Omissions in the current canonical spec

| ID | Omission | Proposed treatment | Blocking status |
| --- | --- | --- | --- |
| P1-O-001 | Normative requirements lack stable IDs and RFC-style keywords | Add a 36-entry `requirements` catalog with status, `MUST`/`MUST_NOT`/`SHOULD`/`MAY`, source references, and acceptance-test links | Addressed in proposal |
| P1-O-002 | Acceptance tests are prose fragments distributed across documents | Add 24 stable acceptance-test definitions and phase ownership | Addressed in proposal |
| P1-O-003 | Build artifacts do not have canonical requirement/test traceability | Add `artifact_traceability` for every Build Queue output | Addressed in proposal |
| P1-O-004 | Perspective, Perspective Result, Source, Claim, Contradiction, Reconciliation Result, and Evaluation Report required fields are not canonicalized | Add `contract_catalog`; retain existing Intent and Run Receipt lists | Addressed in proposal |
| P1-O-005 | Human decisions lack status, options, and blocked phases | Extend each decision and add the perspective-mapping decision | Addressed in proposal, decisions remain open |
| P1-O-006 | The current JSON Schema uses broad open objects for several security-critical sections and cannot enforce cross-array identifier uniqueness/references | Add schemas for new catalogs now; require supplemental semantic checks; deepen existing sections before spec approval if owner requires full structural closure | Open schema-hardening limitation |
| P1-O-007 | Phase approval records have no canonical record contract | Architecture defines approval fields; the exact runtime contract must be included in Phase 2 contract work after decisions | Phased; mapped to AT-010/AT-022 |

## Proposed review artifacts

- `PROJECT_SPEC.proposed.yaml` is the complete proposed canonical document.
- `PROJECT_SPEC.patch` is the reviewable diff from the current canonical spec.
- `project-spec.schema.proposed.json` is the matching proposed validation schema.
- `project-spec.schema.patch` is its reviewable diff.
- `specification-coverage.md` explains compilation traceability.
- `decision-list.md` is the exact approval request.
- `version-0.1-definition-of-done.md` is the revised release-gate summary.

Applying these patches is intentionally deferred. Review must decide whether the catalogs belong inline as proposed or should be split into separately versioned canonical files with explicit references.

## Validation report

Validation used only pre-existing local Python `yaml` and `jsonschema` libraries; no package was installed.

| Check | Result |
| --- | --- |
| Current canonical spec against current Draft 2020-12 schema | PASS (`PROJECT_SPEC_VALID`) |
| Proposed spec against proposed Draft 2020-12 schema | PASS |
| Requirement IDs | 36 unique; 0 duplicate; 0 non-normative statements |
| Acceptance-test IDs | 24 unique; 0 duplicate |
| Requirement-to-test references | 0 unresolved |
| Artifact-to-requirement/test references | 0 unresolved |
| Requirements lacking artifact traceability | 0 |
| Build Queue outputs lacking artifact traceability | 0 |
| Human decisions | 6, all resolved by the approval record |
| Application/dependency files added | 0 |

JSON Schema alone does not enforce uniqueness by one object property or reference existence across arrays; the supplemental semantic check produced the results above and must become a deterministic validation command after package-manager approval.

## Approval boundary

The proposal became ready after P1-C-001 through P1-C-005 and UD-001 through UD-006 were resolved. The canonical spec now includes the accepted selections, an approval record, and deep closed schemas for security-critical sections. Phase 0 and Phase 1 are complete and Phase 2 is ready.

**SPEC_READY_FOR_APPROVAL**
