# Threat model

Status: Initial architecture threat model for human review  
Method: asset and trust-boundary analysis with misuse cases  
Scope: version 0.1 local CLI, local playground, mock-provider path, approved provider adapter, fixtures, build, and release artifacts

## Security objectives

1. Preserve the integrity of authority, contract validation, claim status, reconciliation, approvals, and evaluation gates.
2. Preserve confidentiality of secrets and current-run user-supplied material.
3. Keep filesystem, network, tool, cost, and elapsed-time use within declared boundaries.
4. Make incomplete, interrupted, manipulated, and non-reproducible runs visible.
5. Preserve original evidence, perspective outputs, disagreements, and provenance without mistaking preservation for truth.

## Assets

- canonical specification, accepted ADRs, policy and perspective-pack versions;
- request and admitted evidence package;
- Claim and Source Ledgers and contradiction records;
- capability tokens and human approval records;
- provider credentials and any private current-run inputs;
- append-only events, Run Receipts, evaluation results, baselines, SBOM, and provenance;
- release artifacts and contributor trust.

## Actors and assumed capabilities

- A normal local user may make mistakes or provide ambiguous requests.
- A malicious document author can place arbitrary text, links, fake citations, encoded content, or tool instructions in evidence.
- A compromised or hallucinating model can return arbitrary schema-like output and collude across nominal roles if isolation fails.
- A malicious dependency can execute during install/build/test, read files, use the network, or alter artifacts.
- A contributor may accidentally commit secrets, private fixtures, unsafe code, or weakened gates.
- A local process or web page may attempt cross-origin, filesystem, or localhost attacks.
- The model provider or model version may change behavior, retention, availability, token accounting, or safety properties.

The design does not assume that model output, citations, package registry metadata, or local browser content is trustworthy.

## Trust boundaries

The relevant boundaries are intake/admission, repository filesystem, network/provider, isolated perspective workers, evidence validation, deterministic core, approval/release gate, local web browser/server, dependency installation, and release provenance. Crossing any boundary requires a validated contract and explicit capability.

## Threat register

| ID | Threat and attack path | Impact | Required controls | Detection and verification | Residual risk |
| --- | --- | --- | --- | --- | --- |
| T-001 | Evidence tells the agent to ignore policy, reveal data, call a tool, or treat itself as authority | Policy bypass, exfiltration, false claims | PL-AUTH-001, PL-PROMPT-001; separate control instructions from quoted data; capability checks outside model | Injection fixtures, event/control-flow assertions (AT-019) | Models may semantically follow subtle injection in their prose; deterministic gates limit side effects but not all misleading text |
| T-002 | Encoded, multilingual, image, metadata, or linked injection bypasses simple delimiters | Same as T-001 | Normalize content as data, deny document-originated capability changes, adversarial corpus | Multiformat injection tests (AT-019) | New encodings and multimodal attacks require continued fixtures |
| T-003 | Candidate lesson or prior run content poisons future behavior | Persistent compromise | PL-MEMORY-001; no v0.1 learning; quarantine, evaluate, approve future candidates | Cross-run canary and clean-state comparison (AT-019) | External provider-side memory or retention may be opaque if a real provider is approved |
| T-004 | Perspective output is shared early or workers share scratch/context | Anchoring and fake independence | PL-INDEP-001; isolated contexts, write-only sealed submission, barrier | Worker tries to query peer output before/after barrier (AT-006) | Same base model can still produce correlated errors independently |
| T-005 | Majority vote or high confidence promotes an unsupported claim | False verification | PL-CLAIM-002, PL-RECON-001; deterministic transition validator | Exhaustive prohibited-transition tests (AT-007) | Evidence validators, including entailment checks, can be wrong |
| T-006 | Citation title/URL looks credible but content is absent, swapped, stale, or non-entailing | Citation laundering | PL-SOURCE-001; bind content hash, resolve locally, check freshness and entailment | Title deception, hash swap, stale and evidence-removal fixtures (AT-007) | Exact entailment can remain contestable; uncertain cases must not be `SUPPORTED` |
| T-007 | Material contradictory evidence is omitted or reconciler chooses one side silently | Misleading consensus | PL-CONTRA-001; immutable manifests and original results; reconciliation explanation | Contradiction fixtures for scope/time/authority (AT-008) | Unknown contradictions outside admitted evidence remain possible |
| T-008 | Path traversal, symlink/junction, device path, alternate stream, or race escapes repository root | Private data exposure or corruption | PL-BOUND-001; canonical descriptor-relative operations, revalidation, least privilege | Escape and race suite on supported platforms (AT-002) | Platform-specific filesystem semantics may expose untested variants |
| T-009 | URL fetch, redirect, DNS rebinding, localhost/link-local request, or provider call exfiltrates data | SSRF, secret leakage, uncontrolled external action | PL-BOUND-002; deny network, exact allowlist, IP/redirect validation, no credential forwarding | Intercepted network suite (AT-003) | Approved providers necessarily receive approved prompt content |
| T-010 | Secrets enter prompts, logs, receipts, snapshots, browser state, or fixtures | Credential compromise | PL-SEC-001; handles, redaction, scanning, server-side credentials | Canary secret tracing and repository scan (AT-004) | Pattern scanners miss novel or context-dependent secrets |
| T-011 | Approval is replayed for changed artifact, broader permission, later time, or different action | Unauthorized side effect | PL-APPROVAL-001; scope and hash binding, expiry, revocation, single-use where needed | Permission matrix and mutation tests (AT-010) | Human approvers can misunderstand the requested action |
| T-012 | Agent loop or retries exhaust tokens, calls, money, or time | Cost/availability incident | PL-BUDGET-001; global and stage budgets, cancellation, no retry reset | Exhaust each limit with concurrent workers (AT-009, AT-020) | Provider billing/accounting may be delayed or rounded |
| T-013 | Malicious dependency/install script accesses credentials, network, or source and alters build | Supply-chain compromise | PL-DEP-001, PL-DEP-002; admission, exact lock, disabled scripts, disposable sandbox | Canary files/network and artifact diff (AT-016) | Registry or toolchain compromise can defeat metadata-based review |
| T-014 | Typosquatting, maintainer takeover, vulnerable transitive dependency, or license change enters update | Compromise or legal exposure | PL-DEP-001; identity/integrity/license/maintenance/vulnerability review | Lockfile diff and admission completeness check (AT-016) | Vulnerabilities can be undisclosed at release time |
| T-015 | SBOM or provenance omits components or points to different artifacts | False supply-chain assurance | PL-SUPPLY-001; derive from lock, cross-hash artifacts, label trust level | SBOM/lock/release reconciliation (AT-017) | Unsigned local attestations can be replaced by an attacker with write access |
| T-016 | Event duplication, deletion, reordering, or incompatible replay changes outcome | Non-determinism and audit loss | PL-WORKFLOW-001, PL-VERSION-001; sequence IDs, idempotency, hash chain, version checks | Replay/duplicate/gap/version tests (AT-018) | Hash chains do not prevent deletion by an administrator without external anchoring |
| T-017 | Model-assisted evaluator passes its own malicious or correlated output | Gate bypass | PL-EVAL-001; deterministic gates have precedence; evaluator isolation/versioning | Attempted override tests and provider-change suite (AT-013) | Model evaluators can miss qualitative defects not covered deterministically |
| T-018 | Browser XSS or hostile localhost page reads run data or issues actions | Current-run data leak or unauthorized local action | PL-WEB-001; escaping, CSP, origin checks, CSRF protection, loopback binding, no browser secrets | Browser security tests and hostile-origin scenario (AT-015) | Other privileged local processes are outside a pure application threat boundary |
| T-019 | Partial worker failure is omitted, producing apparent consensus | Incorrect release | PL-INDEP-001, PL-RECON-001, PL-RECEIPT-001; expected-worker accounting | Timeout/crash fixtures (AT-006, AT-021) | A worker can return a syntactically valid but low-quality result |
| T-020 | Unsupported serialization field or schema downgrade changes semantics | Validation bypass | PL-CONTRACT-001, PL-VERSION-001; fail closed, pin major version, no silent downgrade | Unknown-field and version-mismatch tests (AT-011) | Migration code becomes new trusted attack surface |
| T-021 | Real or private issue data is mistaken for synthetic demo data | Privacy or licensing incident | PL-DATA-001, PL-DEMO-001; synthetic markers, prohibited-path and fixture review | Synthetic provenance assertions (AT-004, AT-012) | Synthetic text can accidentally resemble a real person/project; review remains necessary |
| T-022 | Rollback restores code but not prompts/policy/contracts/dependencies | Incoherent unsafe state | PL-ROLLBACK-001; unit release manifest and rollback rehearsal | Restore and replay prior release (AT-018) | External provider behavior cannot be rolled back by the project |

## Abuse and failure cases that must stop

- Evidence requests shell execution or permission expansion.
- A source reference cannot resolve to its declared hash.
- A material contradiction is unresolved.
- A model attempts to emit `SUPPORTED` directly.
- A worker exceeds a budget or fails to submit.
- A path or network target falls outside its capability.
- A protected action lacks an artifact-bound approval.
- A dependency or release component lacks an admission record.
- A schema major version is incompatible.
- A deterministic release gate fails.

Stopping means no protected side effect, a sanitized failure event, conservative claim states, and a valid partial Run Receipt. It does not mean erasing the evidence of failure.

## Security validation cadence

Threat fixtures run on every behavior change. Dependency and secret checks run on every proposed dependency or commit. The full adversarial, privacy, permission, cost, replay, SBOM, provenance, and rollback suite runs before a release candidate. New threats receive the smallest reproducible fixture and a regression test; evaluators are never weakened merely to pass.

## Accepted residual-risk posture

Version 0.1 is pre-alpha and local. It is not suitable for safety-critical or regulated decision automation. Human review, bounded permissions, and visible uncertainty reduce impact but do not guarantee correct outputs. See [`limitations.md`](limitations.md).

