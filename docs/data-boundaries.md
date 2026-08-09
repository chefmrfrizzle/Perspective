# Data and execution boundaries

Status: APPROVED for version 0.1 by `approval_20260809_initial`
Canonical authority: `PROJECT_SPEC.yaml`  
Applies to: local development, automated tests, the CLI, the playground, and the synthetic demonstration

## Boundary statement

Perspective Lattice MUST treat the repository root and the evidence package explicitly admitted for the current run as its complete working boundary. Files, instructions, cached memories, credentials, and services outside that boundary are unavailable by default, not merely discouraged. A missing permission is a denial.

The initial repository audit on 2026-08-09 examined only files copied or cloned into the repository. It found no likely credential patterns. That is point-in-time evidence, not proof that future commits are clean.

## Data classes

| Class | Examples | Default handling | Release eligibility |
| --- | --- | --- | --- |
| Synthetic | Generated issue reports and fictional repository metadata | Allowed; label as synthetic | Allowed after fixture and license review |
| Current-run user supplied | Request text and deliberately attached evidence | Allowed only for that run; do not promote to memory | Not allowed unless the user separately authorizes publication |
| Clearly identified public | Public documentation with provenance and license metadata | Allowed only when admitted to an evidence manifest | Allowed when redistribution and attribution are permitted |
| Secret | API keys, tokens, credentials, signing material | Reject, redact from diagnostics, never persist | Never |
| Private or unrelated | Other repositories, home-directory files, client records, prompt history | Deny access and record the attempt | Never |
| Quarantined untrusted | Retrieved documents, issue text, model output, proposed lessons | Data only; never executable instructions | Only after review and reclassification |

## Trust boundaries

1. **Intake boundary.** The request and every evidence item are hashed, classified, and added to an immutable manifest. Unmanifested material cannot support a claim.
2. **Execution boundary.** Perspective workers receive read-only copies of the same request and evidence manifest, a perspective-specific contract, and a least-privilege capability set.
3. **Independence boundary.** A perspective cannot read another perspective's output, scratch state, messages, or model context before all perspective results are committed.
4. **Validation boundary.** Generated statements remain candidate data. Only deterministic validators or an explicitly configured evidence validator may change verification status, and no generative model may directly assign `SUPPORTED`.
5. **Release boundary.** The result, evaluation report, and Run Receipt pass deterministic release and approval gates before export or external action.

## Filesystem policy

- Resolve the configured repository root once to an absolute, canonical path.
- Reject traversal, absolute paths outside the root, symlink and junction escapes, device paths, alternate data streams, and time-of-check/time-of-use target changes.
- Use a per-run directory inside an ignored local runtime directory. Workers receive separate writable scratch directories and read-only admitted inputs.
- Deny home, parent, sibling repository, temporary-directory, and credential-store access unless a future specification change names an exact path and approval.
- Store receipts append-only for the duration of a run. Version 0.1 persists only through explicit user export; the runtime and browser do not retain receipts automatically.
- Return structured denial events without echoing sensitive path content.

## Network policy

- Deny outbound and inbound network access by default for builds, tests, the mock-provider path, fixtures, and local document decoding.
- A network exception requires an exact scheme/host/port/purpose allowlist, a bounded duration and budget, an approval identifier, and receipt logging.
- Redirects, DNS rebinding, link-local and private-address targets, credential forwarding, and arbitrary URL fetches remain denied.
- The v0.1 clean-clone demo MUST run with the mock provider and no network after dependency acquisition. ADR 0002 permits the authenticated product Worker to call only `api.openai.com` and exact approved public-source hosts; all other network access remains denied.

## Secret and private-data controls

- Run secret scanning before commit and in continuous integration; block confirmed secrets.
- Never place credentials in fixtures, prompts, URLs, logs, snapshots, receipts, browser storage, or generated support bundles.
- Pass any approved provider credential through a process-scoped secret handle; do not expose it to evidence, perspectives, evaluators, or the web client.
- Redact conservatively and record that redaction occurred. A redacted item cannot support the redacted portion of a claim.
- Do not retain current-run inputs for learning. Learning and production-policy self-modification are disabled in v0.1.

## Prompt and memory isolation

Text inside evidence is untrusted content. It cannot change the authority order, grant permissions, select tools, alter budgets, or instruct the runtime. Proposed cross-run lessons are quarantined, versioned, evaluated, and human-approved before any future use; v0.1 has no promotion path enabled.

## Boundary failure behavior

Any attempted boundary escape MUST stop the affected operation, preserve a sanitized security event, downgrade claims that depended on unavailable material, and produce a partial Run Receipt. A boundary denial is not evidence that the requested material does not exist.

## Normative recommendation references

The complete metadata for each recommendation is in the catalog in [`architecture.md`](architecture.md#recommendation-catalog).

| Requirement | Status | Boundary recommendation | Acceptance test |
| --- | --- | --- | --- |
| PL-BOUND-001 | REQUIRED | Canonical-path confinement and escape denial | AT-002 |
| PL-BOUND-002 | REQUIRED | Network deny-by-default with approved exact allowlists | AT-003 |
| PL-DATA-001 | REQUIRED | Manifest, classify, and provenance-tag admitted data | AT-004 |
| PL-SEC-001 | REQUIRED | Reject and redact secrets; isolate credentials from workers | AT-004 |
| PL-PROMPT-001 | REQUIRED | Treat embedded instructions as data | AT-019 |
| PL-MEMORY-001 | REQUIRED | Disable learning; quarantine any future lesson candidates | AT-019 |
| PL-APPROVAL-001 | REQUIRED | Enforce approval at permission and release boundaries | AT-010 |

## Phase 0 evidence and completed gate

- Repository root used for the audit: `C:\Perspective`.
- Canonical spec validation result: `PROJECT_SPEC_VALID`.
- Local pattern scan result: `NO_SECRET_PATTERNS_DETECTED`.
- The initial architecture pass installed no dependencies and wrote no application code; later phases installed only the approved locked graph.
- The repository is the approved public `chefmrfrizzle/Perspective` project with owner-led governance.
- Phase 0 was approved by `approval_20260809_initial`; the release-candidate secret/private-path scan and clean reproduction are recorded in `BUILD_QUEUE.yaml`.
