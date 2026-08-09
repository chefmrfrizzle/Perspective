# Prompt 1 compilation coverage

This matrix supplements [`../specification-coverage.md`](../specification-coverage.md) by tracing the architecture proposal into the proposed canonical additions.

| Compilation need | Proposed canonical location | Schema enforcement | Semantic validation | Status |
| --- | --- | --- | --- | --- |
| Normative source declaration | `normative_requirement_source: requirements` | Constant value | N/A | COVERED |
| Stable requirement IDs | `requirements[].id` | ID pattern | Uniqueness check | COVERED |
| REQUIRED/RECOMMENDED/EXPERIMENTAL/DEFERRED status | `requirements[].status` | Closed enum | N/A | COVERED |
| Normative keyword in every requirement | `requirements[].statement` | MUST/MUST_NOT/SHOULD/SHOULD_NOT/MAY pattern | Zero non-normative check | COVERED |
| Canonical-source trace | `requirements[].source_refs` | Non-empty unique strings | Human review of exact paths | COVERED; REVIEW REQUIRED |
| Requirement acceptance mapping | `requirements[].acceptance_tests` | ID pattern and non-empty | Cross-reference existence | COVERED |
| Acceptance-test definition and phase | `acceptance_tests[]` | Closed object and phase enum | ID uniqueness | COVERED |
| Every Build Queue output mapped | `artifact_traceability[]` | Closed object, non-empty maps | Exact output-set comparison | COVERED |
| Missing runtime contract fields | `contract_catalog` plus existing Intent/Receipt fields | Required contract names and unique field lists | Phase 2 fixture design | COVERED AT SPEC LEVEL |
| Material implementation choices | `human_decisions_required_before_implementation[]` | Approved selection and approval ID | Exact approval record | APPROVED |
| License conflict | `project.license_status: approved`, UD-001 | Closed status enum | File/spec consistency check | RESOLVED |
| Generic/domain perspective mapping | `perspective_mapping` decision | Decision object validation | Human approval | RESOLVED |
| Unsupported claim invariant | PL-CLAIM-002 | Normative statement validation | AT-007 transition suite | COVERED |
| Hallucination limitation | PL-LIMIT-001 | Normative statement validation | AT-024 documentation/UI suite | COVERED |
| Deep validation of existing open objects | Existing schema sections | Partial | Supplemental review | LIMITATION P1-O-006 |

The accepted specification contains 36 requirements, 24 acceptance tests, 24 artifact mappings, and 6 approved decisions. No requirement or Build Queue output is untraced.
