# Conflict-free decision response template

Use this template whenever a material choice blocks implementation. One response must select exactly one option for every listed decision, bind the approval to exact artifacts and scope, and keep unknown choices as `DECISION_REQUIRED`.

```yaml
decision_response:
  approval_id: approval_YYYYMMDD_short_name
  approved_at: YYYY-MM-DD
  approver: repository_owner_or_named_delegate
  source: explicit_human_response
  decisions:
    - id: UD-NNN
      status: APPROVED # or DECISION_REQUIRED
      selected_option: exact_option_identifier # omit when DECISION_REQUIRED
      purpose: why this option is needed
      alternative_considered: strongest rejected option
      principal_risk: main residual risk
      verification_method: exact test, review, or artifact
      affected_acceptance_tests: [AT-NNN]
  artifact_refs:
    - exact/path/to/artifact
  authorization:
    permitted_actions: []
    prohibited_actions: []
  conflict_checks:
    canonical_spec_matches: true
    schema_matches: true
    adr_matches: true
    build_queue_matches: true
    dependency_policy_matches: true
    data_and_permission_boundaries_unchanged: true
  statement: >-
    I approve only the decisions, artifacts, and actions listed above. Any
    omitted or contradictory material choice remains DECISION_REQUIRED and
    implementation must stop at the affected boundary.
```

## Approved version 0.1 selections

The conflict-free response applied to this release is:

- `UD-001`: Apache-2.0.
- `UD-002`: pnpm 11.5.3 on Node.js 24.16.0 with one frozen lockfile.
- `UD-003`: mock-only; no real-provider adapter, credentials, or runtime model network access.
- `UD-004`: ephemeral/export-only receipts; no automatic or durable storage.
- `UD-005`: public `chefmrfrizzle/Perspective` with owner-led governance; trusted signing remains deferred.
- `UD-006`: exactly three mapped workers—issue reporter/literal interpreter, repository maintainer/practical operator, and security reviewer/adversarial examiner.

These selections do not conflict: mock-only agrees with the network and privacy boundary; export-only agrees with the persistence boundary; the three role mappings satisfy both the generic contracts and domain demonstration without creating six workers; Apache-2.0 agrees with `LICENSE`; and owner-led governance agrees with release approval while leaving trusted signing explicitly deferred.
