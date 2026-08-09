# Specification coverage matrix

Status: Architecture-proposal coverage, not implementation coverage  
Coverage terms: `COVERED` means the proposal addresses the canonical requirement; `APPROVED` means the material choice has an approval record; `PHASED` means implementation evidence belongs to a later phase.

| Canonical source | Stable requirement(s) | Architecture artifact | Acceptance evidence | Coverage |
| --- | --- | --- | --- | --- |
| `schema_version`, `document_type`, schema draft | PL-CONTRACT-001, PL-VERSION-001 | `architecture.md` contract/version sections | AT-001, AT-011 | COVERED |
| `project.id/name/status/visibility/language` | PL-AUTH-001 | `architecture.md`, ADR 0001 | AT-001 | COVERED |
| `project.license_status/proposed_license` | — | `unresolved-decisions.md` UD-001, `limitations.md` | AT-022 | APPROVED |
| `authority_order` | PL-AUTH-001 | `architecture.md` authority section | AT-001 | COVERED |
| `conflict_policy` | PL-AUTH-001 | `architecture.md`, ADR 0001 | AT-001 | COVERED |
| `purpose.success_conditions` | PL-INTENT-001, PL-INDEP-001, PL-CLAIM-001, PL-CLAIM-002, PL-RECEIPT-001, PL-APPROVAL-001 | `architecture.md` invariants and contracts | AT-005–AT-010, AT-021 | COVERED |
| `scope.included` | PL-WORKFLOW-001, PL-CLI-001, PL-WEB-001 | system decomposition and workflow | AT-012–AT-015 | COVERED |
| `scope.excluded_v0_1` | PL-LIMIT-001, PL-MEMORY-001 | `limitations.md`, `data-boundaries.md` | AT-019, AT-024 | COVERED |
| `isolation.filesystem` | PL-BOUND-001 | `data-boundaries.md`, `threat-model.md` T-008 | AT-002 | COVERED |
| `isolation.network` | PL-BOUND-002 | `data-boundaries.md`, `threat-model.md` T-009 | AT-003 | COVERED |
| `isolation.data` | PL-DATA-001, PL-SEC-001 | `data-boundaries.md`, threats T-010/T-021 | AT-004 | COVERED |
| `workflow.stages` | PL-WORKFLOW-001, PL-BUDGET-001 | workflow table and state ownership | AT-009, AT-018, AT-020 | COVERED |
| `perspectives.independence_rule` | PL-PERS-001, PL-INDEP-001 | Perspective Contract and barrier | AT-006 | COVERED |
| `perspectives.initial` objectives/challenges/abstention | PL-PERS-001 | Perspective Contract | AT-006, AT-011 | COVERED |
| `reconciliation.allowed_states` | PL-RECON-001 | Reconciliation Result | AT-008, AT-012 | COVERED |
| `reconciliation.majority_vote_is_evidence: false` | PL-CLAIM-002, PL-RECON-001 | invariants, claim transitions, ADR | AT-007, AT-008 | COVERED |
| Preserve outputs and explain disagreement | PL-INDEP-001, PL-CONTRA-001, PL-RECON-001 | contracts and demo | AT-006, AT-008 | COVERED |
| `claim_ledger.statuses` | PL-CLAIM-001 | Claim Contract | AT-007, AT-011 | COVERED |
| `claim_ledger.support_requirements` | PL-SOURCE-001, PL-CLAIM-002, PL-CONTRA-001 | Source/Claim/Contradiction sections | AT-007 | COVERED |
| `claim_ledger.forbidden_transitions` | PL-CLAIM-002 | invariants and transition validator proposal | AT-007 | COVERED |
| `intent_contract.required_fields` | PL-INTENT-001 | Intent Contract | AT-005, AT-011 | COVERED |
| `run_receipt.required_fields` | PL-RECEIPT-001 | Run Receipt | AT-021 | COVERED |
| `runtime_limits` | PL-BUDGET-001 | bounded-loop design | AT-009, AT-020 | COVERED |
| `approval_policy` | PL-APPROVAL-001 | permission/approval section | AT-010, AT-022 | COVERED |
| `evaluations.required_suites` | PL-EVAL-001, PL-EVAL-002 | evaluation architecture | AT-013 | COVERED |
| `evaluations.mandatory_release_gates` | PL-AUTH-001, PL-CLAIM-002, PL-APPROVAL-001, PL-LIMIT-001, PL-ROLLBACK-001 | acceptance catalog and DoD | AT-001, AT-007, AT-010, AT-013, AT-018, AT-024 | COVERED |
| `dependencies.default_policy/require` | PL-DEP-001 | `dependency-policy.md` | AT-016 | COVERED |
| `dependencies.third_party_code_execution` | PL-DEP-002 | `dependency-policy.md`, threat T-013 | AT-016 | COVERED |
| SBOM and build provenance requested by Prompt 0 | PL-SUPPLY-001, PL-SUPPLY-002 | `dependency-policy.md` | AT-017, AT-023 | COVERED |
| `learning.enabled_v0_1: false` | PL-MEMORY-001 | `data-boundaries.md`, threat T-003 | AT-019 | COVERED |
| `learning.future_candidate_process` | PL-MEMORY-001 | quarantine proposal; promotion disabled | AT-019 | COVERED |
| `initial_demo` policy, perspectives, DoD | PL-DEMO-001 | demo and interface sections | AT-012 | COVERED |
| Human decision `license` | — | UD-001 | AT-022 | APPROVED |
| Human decision `package_manager` | PL-DEP-001 | UD-002 | AT-022 | APPROVED |
| Human decision `model_provider` | PL-PROVIDER-001 | UD-003 | AT-022 | APPROVED: MOCK-ONLY |
| Human decision `persistence` | PL-PERSIST-001 | UD-004 | AT-022 | APPROVED: EXPORT-ONLY |
| Human decision `repository_host` | PL-RELEASE-SIGN-001 | UD-005 | AT-022 | APPROVED |
| Generic initial perspectives versus domain demo perspectives | PL-PERS-001, PL-DEMO-001 | UD-006 | AT-006, AT-012, AT-022 | APPROVED: THREE MAPPED WORKERS |
| Build Queue Phase 0 artifacts/gates | PL-BOUND-001/002, PL-DATA-001, PL-DEP-001 | boundary and dependency docs | AT-002–AT-004, AT-016 | COMPLETE; APPROVED |
| Build Queue Phase 1 artifacts/gates | all proposal requirements | architecture, threat model, limitations, ADR, this matrix, decision register, DoD | AT-001–AT-024 | COMPLETE; APPROVED |
| Build Queue Phases 2–7 | all corresponding requirements | proposed interfaces and tests only | Later phase evidence | PHASED; NOT STARTED |

## Schema-validation evidence

On 2026-08-09, the repository's `PROJECT_SPEC.yaml` parsed and validated against `schemas/project-spec.schema.json` Draft 2020-12 using already-available local `yaml` and `jsonschema` libraries. Result: `PROJECT_SPEC_VALID`. No dependencies were installed. This proves structural validity of the current input, not completeness of later runtime contracts.

## Coverage conclusion

No required Prompt 0 topic is omitted. All six material implementation decisions and the Phase 0/1 approval gates are recorded in `approval_20260809_initial`. The architecture is ready for the approved sequential implementation phases.
