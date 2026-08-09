# Prompt 1 decision and approval list

Reply with exact selections; do not use “use defaults.” Details and consequences are in [`../unresolved-decisions.md`](../unresolved-decisions.md).

```text
UD-001 license:
  Selection: <Apache-2.0 | another named license | remove LICENSE pending decision>
  Rationale:

UD-002 package manager:
  Selection: <pnpm with exact supported version policy | another named manager with policy>
  Rationale:

UD-003 model provider:
  Selection: <mock-only v0.1 | named provider plus mandatory mock>
  If named: <approved models, sent data, host allowlist, retention, credential handling, maximum cost>
  Rationale:

UD-004 receipt persistence:
  Selection: <repository-local files | ephemeral/export-only | named database>
  Policy: <location, retention, deletion, concurrency, encryption/export and migration expectations>
  Rationale:

UD-005 repository ownership and governance:
  Repository/host:
  Owner:
  Maintainer approvers:
  Release approvers:
  Security contact/authority:
  Signing custody or deferred:

UD-006 perspective mapping:
  Selection: <three mapped domain workers | two separate layers/six workers | another exact mapping>
  Mapping and worker count:
  Rationale:

P1-O-006 schema depth:
  Selection: <approve proposed partial deepening with Phase 2 follow-up | require full deep schema before approval>

AG-001 Phase 0 boundary/dependency proposal:
  <APPROVED | CHANGES_REQUIRED with exact changes>

AG-002 Phase 1 architecture proposal:
  <APPROVED | CHANGES_REQUIRED with exact changes>

AG-003 Prompt 1 canonical patch:
  <APPROVE_PATCH | CHANGES_REQUIRED with exact changes>
```

Approval must bind to the reviewed file versions or hashes. Any post-approval material patch requires renewed approval.

