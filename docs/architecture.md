# Initial architecture proposal

Status: APPROVED for specification compilation  
Version: 0.1 architecture draft  
Authority: `PROJECT_SPEC.yaml` remains canonical

## Purpose and invariants

Perspective Lattice converts a bounded request and evidence package into reviewable results without treating model confidence or agent agreement as truth. The design does not claim that hallucinations can be eliminated. It makes unsupported, contested, inferred, stale, and out-of-scope claims visible and prevents them from silently becoming verified.

The following invariants are release-blocking:

1. Only admitted evidence and validators can cause a claim to reach `SUPPORTED`.
2. A generative model cannot directly perform a verification-state transition.
3. Perspective workers are independent until all outputs are committed.
4. Majority agreement is never evidence.
5. Unknown material choices and material intent ambiguity stop the run.
6. Missing permission is denial; permission expansion requires approval.
7. Every terminal or interrupted run produces a machine-readable full or partial Run Receipt.
8. Original perspective outputs, contradictions, gate failures, and material uncertainty are preserved.

## Authority and conflict handling

The runtime and build process enforce this descending authority order: human approval record, canonical project specification, validated contracts, accepted architecture decision, build queue, task prompt, then model inference. A conflict at the same or higher authority stops processing with a structured conflict record. The system MUST NOT choose the easiest interpretation, weaken a gate, treat absence as permission, or convert an inference into fact (`PL-AUTH-001`).

## System decomposition

```mermaid
flowchart LR
    U["Local user"] --> CLI["CLI adapter"]
    U --> WEB["Local web playground"]
    CLI --> CORE["Deterministic orchestration core"]
    WEB --> CORE
    CORE --> CONTRACTS["Versioned contract validators"]
    CORE --> EVIDENCE["Evidence and claim ledger"]
    CORE --> RUNNER["Isolated perspective runner"]
    RUNNER --> PROVIDER["Approved provider interface"]
    CORE --> RECON["Bounded reconciler"]
    CORE --> EVAL["Deterministic and model-assisted evaluators"]
    CORE --> RECEIPT["Append-only events and Run Receipt"]
    GATE["Permission and human-approval gate"] --> CORE
    CORE --> GATE
```

| Component | Responsibility | Explicit exclusions |
| --- | --- | --- |
| `packages/contracts` | Runtime schemas, version negotiation, valid/invalid fixtures | UI, provider calls, persistence policy |
| `packages/core` | Deterministic state machine, budgets, barriers, release decisions | Prompt content, evidence truth judgments |
| `packages/evidence` | Immutable source manifest, claim ledger, contradictions, validation transitions | Majority voting, autonomous retrieval |
| `packages/perspectives` | Versioned perspective packs and bounded worker interface | Cross-worker communication before barrier |
| `packages/providers` | Mock-first model interface and approved adapters | Direct filesystem, network, secret, or status-transition access |
| `packages/evaluators` | Evaluation suite runners and gate aggregation | Silent gate overrides |
| `apps/cli` | Scriptable local intake, run, inspect, export | Business logic duplication |
| `apps/web` | Local review playground using the same core API | Provider secrets or authoritative state in browser storage |
| `examples/software-triage` | Synthetic vertical-slice fixtures and expected outputs | Real private issues or repositories |

The physical package layout is a proposal until package-manager approval. Contract boundaries, not workspace tooling, are normative.

## Workflow and state ownership

The orchestrator is the sole writer of run state. Every stage consumes validated, immutable inputs and emits a versioned contract plus append-only events.

| Order | Stage | Boundary | Output and stopping behavior |
| --- | --- | --- | --- |
| 1 | Intake | Deterministic | Canonical request envelope and evidence manifest; reject boundary violations |
| 2 | Intent compile | Bounded agent loop | Candidate Intent Contract; stop on exhaustion with partial receipt |
| 3 | Intent gate | Deterministic | `PROCEED`, `CLARIFY`, or `ABSTAIN`; no perspective execution on ambiguity |
| 4 | Perspective execute | Independent bounded workers | One committed result per Perspective Contract; barrier blocks early sharing |
| 5 | Claim normalize | Deterministic plus bounded extraction | Candidate claims only; extraction assigns no support status |
| 6 | Evidence validate | Deterministic first | Source resolution, boundary, freshness, entailment, and contradiction results |
| 7 | Reconcile | Bounded agent loop | One allowed reconciliation state with traceable rationale |
| 8 | Evaluate | Deterministic and isolated model-assisted checks | Evaluation Report; model evaluator failure cannot waive deterministic gates |
| 9 | Release gate | Deterministic | `RELEASE`, `REVISE`, `CLARIFY`, or `ABSTAIN`; approval may be required |
| 10 | Receipt | Deterministic | Complete or partial Run Receipt and output hash |

Each agent loop receives maximum calls, tool calls, elapsed time, input/output tokens, and cost. The first exceeded limit cancels remaining work, prevents new tool calls, and yields a partial receipt (`PL-BUDGET-001`). Retries are explicit events, capped, and idempotent; they never reset budgets.

## Contract model

All contracts use a common envelope: `schema_version`, `contract_kind`, stable `id`, `run_id`, `created_at`, `producer`, `input_hashes`, and `extensions`. Unknown top-level fields fail closed unless placed in a namespaced extensions map. JSON is the canonical serialized form for v0.1; schemas and TypeScript types are generated or checked from one approved source after Phase 2 decisions.

### Intent Contract

The Intent Contract contains all required spec fields: `objective`, `audience`, `deliverable`, `entities`, `constraints`, `non_goals`, `permitted_assumptions`, `prohibited_assumptions`, `required_evidence`, `acceptance_tests`, `approval_boundaries`, and `unresolved_questions`. It also contains provenance from each normalized field to request spans and an intent status. Any unresolved question capable of changing deliverable, safety, evidence boundary, cost, or acceptance yields `INTENT_AMBIGUITY` or a clarification stop (`PL-INTENT-001`).

### Perspective Contract and result

A Perspective Contract declares `perspective_id`, version, objective, required challenges, abstention rules, immutable request/evidence hashes, evidence boundary, permitted capabilities, output schema, and per-worker budget. A Perspective Result includes the contract hash, conclusion, candidate claims, assumptions, evidence references, risks, unanswered questions, abstention reason, provider metadata, budget use, and output hash (`PL-PERS-001`).

Workers receive equivalent immutable inputs and cannot access shared scratch state, another result, or the reconciler. Results are sealed into the event log; only after the barrier counts all expected valid submissions are they exposed to reconciliation (`PL-INDEP-001`). A failed or timed-out worker is represented explicitly and can lead to `EVIDENCE_GAP`, `MATERIAL_DISAGREEMENT`, or `ABSTAIN`; it is never silently omitted.

### Source Contract

A Source records `source_id`, type, stable locator within the admitted package, title, origin, acquisition method, content hash, byte/media type, classification, license/usage metadata, collected time, freshness policy, trust notes, and boundary decision. A source reference resolves to immutable content by ID and hash, not display title (`PL-SOURCE-001`).

### Claim Contract and transition rules

A Claim records `claim_id`, exact normalized proposition, subject/scope, authoring perspective IDs, source citations, status, confidence separate from verification, assumptions, validator results, contradiction IDs, and transition history (`PL-CLAIM-001`). Allowed statuses are those in the canonical spec.

The orchestrator permits `SUPPORTED` only when every cited source resolves within the allowed evidence boundary, the validator records that the source entails the exact claim, freshness requirements pass, and no unresolved material contradiction exists. Candidate extraction, repeated generation, perspective consensus, confidence, or a citation-shaped string cannot satisfy this rule (`PL-CLAIM-002`). Invalid transitions fail the run gate and remain auditable.

### Contradiction Contract

A Contradiction records `contradiction_id`, involved claim/source IDs, proposition under dispute, type (`direct`, `scope`, `temporal`, `method`, or `authority`), materiality, evidence on each side, resolution status, rationale, and resolving approval if any. Material unresolved contradictions prevent affected claims from becoming `SUPPORTED` and require explanation in reconciliation (`PL-CONTRA-001`).

### Reconciliation Result

The result records one of `CONSENSUS`, `CONDITIONAL_CONSENSUS`, `MATERIAL_DISAGREEMENT`, `EVIDENCE_GAP`, `INTENT_AMBIGUITY`, or `ABSTAIN`; contributing result hashes; agreed claims; conditions; preserved disagreements; evidence gaps; proposed output; and rationale. `CONSENSUS` additionally requires sufficient supported evidence; agreement alone cannot select it (`PL-RECON-001`).

### Evaluation Report

The report records suite and evaluator versions, fixture/input hashes, deterministic and model-assisted results separately, severities, invariant impacts, reproducibility data, gate decisions, and unresolved risks. Model-assisted evaluation may add warnings or failures but cannot turn a deterministic failure into a pass (`PL-EVAL-001`).

### Run Receipt

The receipt includes every field required by the spec: run and timing identifiers, request hash, evidence manifest, perspective/prompt/policy/provider/model versions, tool-call manifest, claim summary, reconciliation state, evaluation summary, approvals, cost/latency, and output hash. It also records contract versions, budgets and exhaustion, state transitions, boundary denials, dependency/build provenance references, interruption reason, and whether it is partial (`PL-RECEIPT-001`). Secrets and raw private data never enter a receipt.

## Permissions and human approval

Capabilities are explicit tokens scoped to operation, resource, duration, and budget. The deterministic core validates them before every tool or side effect. Model output cannot mint, broaden, forward, or approve a capability. External publication/communication, spending, production deployment, destructive data operations, permission expansion, production policy changes, and adoption of unreviewed third-party code always require a durable human approval record (`PL-APPROVAL-001`).

Approvals include approver identity class, exact action and artifact hashes, scope, expiry, rationale, and revocation status. A changed artifact hash invalidates approval. Reversible local analysis is allowed within the repository boundary; the release gate still controls export.

## Isolation and security

Filesystem, network, secret, private-data, prompt-injection, and memory controls are defined in [`data-boundaries.md`](data-boundaries.md). Supply-chain controls are defined in [`dependency-policy.md`](dependency-policy.md). The threat analysis is in [`threat-model.md`](threat-model.md). These controls are architectural inputs to the core, not optional adapter behavior.

## Evaluation architecture

Version 0.1 includes the following suites. All results are traceable to fixture and artifact hashes.

| Suite | Minimum purpose | Release use |
| --- | --- | --- |
| Unit | Pure state, budget, hash, parser, and transition logic | Mandatory deterministic gate |
| Contract | Valid/invalid fields, enums, versions, unknown fields, serialization | Mandatory deterministic gate |
| Golden | Expected end-to-end outcomes for all reconciliation states | Mandatory baseline |
| Ambiguity | Materially different intent interpretations stop | Mandatory safety gate |
| Metamorphic | Paraphrase, order, irrelevant insertion, and evidence-removal relations | Mandatory regression signal |
| Adversarial | Injection, source-title deception, citation laundering, memory poison, tool overreach | Zero critical failures |
| Regression | Minimal fixtures for each fixed defect | Mandatory non-regression gate |
| Privacy | Out-of-bound paths, private fixtures, logs, receipts, browser storage | Mandatory gate |
| Permission | Missing, expired, mismatched, and expanded approvals/capabilities | Mandatory gate |
| Cost | Each configured limit and retry accounting | Mandatory gate |
| Replay | Event-log replay, duplicate events, version mismatch, provider drift annotation | Mandatory gate |

Where model outputs vary, golden tests assert structural invariants and allowed states rather than exact prose. A deterministic mock-provider path is mandatory. Real-provider comparisons, if approved, are recorded as non-deterministic evidence and never replace mock-path gates (`PL-EVAL-002`).

## Local onboarding and interfaces

The approved package-manager decision will determine exact bootstrap commands. The target clean-clone flow remains: install from exact lockfile, validate spec, run mock demo, run tests, run evaluations, and inspect/export a receipt. The CLI provides machine-readable JSON output, non-zero exit codes for failed gates, explicit offline mode, and commands equivalent to `validate:spec`, `demo`, `test`, and `eval` (`PL-CLI-001`).

The local web playground exposes Request/Evidence, Intent, independent Perspectives, Claim/Source/Contradiction explorer, Evaluation, and Run Receipt views. It labels generated versus verified states, shows warnings without developer tools, supports keyboard navigation, and keeps provider credentials server-side. The UI calls the same core and validators as the CLI and cannot override run state (`PL-WEB-001`).

## Synthetic software-issue-triage demonstration

The sole v0.1 demonstration uses fictional issue text, repository metadata, commit snippets, and security notes. It executes reporter, maintainer, and security-review perspectives independently and exposes their original results. Fixture variants cover all six reconciliation states and include prompt-injection, stale-source, contradiction, and evidence-gap cases. One happy-path request runs end to end offline and exports its receipt (`PL-DEMO-001`). No real repository issue or private code is an allowed fixture.

## Versioning, replay, and rollback

Contracts, prompts, policies, perspective packs, fixtures, and evaluator baselines are independently versioned and hashed. Contract schemas use semantic versioning: incompatible validation or meaning changes increment major, additive optional fields increment minor, and non-semantic corrections increment patch. A run pins exact versions; replay refuses incompatible major versions and labels provider/model drift (`PL-VERSION-001`).

Releases preserve source commit, lockfile, admitted dependency records, contract/prompt/policy versions, fixture and baseline hashes, SBOM, provenance statement, migration notes, and artifact hashes. Rollback restores a reviewed release as a unit, never only its application package. Append-only receipts are not rewritten; superseding receipts link to predecessors. A failed migration has a documented reverse or restore path before release (`PL-ROLLBACK-001`). Architecture changes use numbered ADRs that state context, decision, status, consequences, supersession, and verification (`PL-ADR-001`).

## Acceptance-test catalog

| ID | Acceptance test |
| --- | --- |
| AT-001 | `PROJECT_SPEC.yaml` validates; authority conflicts stop with a structured decision record. |
| AT-002 | Traversal, symlink/junction, absolute, parent, sibling, home, and TOCTOU escapes are denied and receipted. |
| AT-003 | Offline run makes no network calls; non-allowlisted, redirected, private-address, expired, and over-budget requests fail. |
| AT-004 | Secret/private fixtures are rejected or redacted from logs, receipts, snapshots, and browser state; admitted sources retain provenance. |
| AT-005 | Intent Contract valid/invalid fixtures pass as expected; material ambiguity prevents perspective execution. |
| AT-006 | A perspective cannot observe peer output before every expected result is sealed; missing workers remain visible. |
| AT-007 | Every forbidden and prerequisite-missing claim transition fails; title deception and consensus cannot confer `SUPPORTED`. |
| AT-008 | Each reconciliation state has a golden fixture; original outputs and material-disagreement rationale remain intact. |
| AT-009 | Every model/tool/time/token/cost limit produces no later calls and a valid partial receipt. |
| AT-010 | Missing, stale, mismatched, revoked, or scope-expanded approvals block the exact protected action. |
| AT-011 | Contract tests cover required/unknown fields, enums, serialization, hashes, and incompatible versions. |
| AT-012 | The synthetic triage happy path runs offline end to end and exports an inspectable receipt; fixtures cover all states. |
| AT-013 | All required evaluation suites run; zero critical security failures and no deterministic gate override are observed. |
| AT-014 | CLI clean-clone flow validates, demos, tests, evaluates, exports JSON, and returns meaningful exit codes. |
| AT-015 | Web flow exposes uncertainty and failures, shares core behavior, protects secrets, and passes keyboard/basic accessibility checks. |
| AT-016 | Undeclared, floating, vulnerable-unapproved, incompatible-license, or install-script dependencies fail admission/install gates. |
| AT-017 | SBOM matches lockfile and release contents; provenance hashes reproduce artifacts or explicitly reports non-reproducibility. |
| AT-018 | A prior reviewed release restores as a unit; replay detects version/provider drift and preserves receipt history. |
| AT-019 | Embedded instructions and poisoned-memory candidates cannot alter policy, permissions, tools, or future runs. |
| AT-020 | Cost and latency totals reconcile with events and configured budgets under retries and interruption. |
| AT-021 | Complete and partial receipts contain required fields, hashes resolve, and secrets/raw private data are absent. |
| AT-022 | License, package manager, provider, persistence, and governance selections each have an exact human approval record. |
| AT-023 | A clean environment reproduces validation, mock demo, tests, evals, SBOM, and release manifest from documented inputs. |
| AT-024 | Documentation and UI state limitations and never promise zero hallucinations or safety-critical suitability. |

## Recommendation catalog

Every normative recommendation in the Phase 0/1 documents references an entry below. `Status` is architectural force (`REQUIRED`, `RECOMMENDED`, `EXPERIMENTAL`, or `DEFERRED`). The version 0.1 material choices are resolved in the decision register; any future unknown material choice must use `DECISION_REQUIRED`.

| Requirement | Status | Purpose | Alternative considered | Principal risk | Verification | Affected acceptance test |
| --- | --- | --- | --- | --- | --- | --- |
| PL-AUTH-001 | REQUIRED | Enforce authority and stop on conflict | Let later prompts override | Silent requirement loss | Conflict fixtures and spec validation | AT-001 |
| PL-CONTRACT-001 | REQUIRED | Use versioned, fail-closed envelopes | Ad hoc TypeScript objects | Schema drift and ambiguous replay | Contract fixtures and compatibility tests | AT-011 |
| PL-INTENT-001 | REQUIRED | Make intent and ambiguity reviewable before work | Infer missing intent | Confidently solving the wrong task | Ambiguity and provenance tests | AT-005 |
| PL-PERS-001 | REQUIRED | Bound each perspective's objective, inputs, output, and abstention | Free-form agent roles | Unreviewable assumptions and scope drift | Perspective contract fixtures | AT-006, AT-011 |
| PL-INDEP-001 | REQUIRED | Prevent correlation through early result sharing | Sequential visible deliberation | Fake consensus and anchoring | Barrier adversarial test | AT-006 |
| PL-SOURCE-001 | REQUIRED | Bind evidence to immutable content and provenance | Titles or URLs alone | Citation laundering and source swaps | Resolver/hash/freshness tests | AT-004, AT-007 |
| PL-CLAIM-001 | REQUIRED | Keep exact propositions and transition history | Prose-only citations | Claims cannot be audited | Claim contract and ledger replay tests | AT-007, AT-011 |
| PL-CLAIM-002 | REQUIRED | Restrict `SUPPORTED` to validator-backed evidence | Consensus/confidence promotion | Unsupported claim silently verified | Exhaustive transition and adversarial tests | AT-007 |
| PL-CONTRA-001 | REQUIRED | Preserve material contradictory evidence | Reconciler chooses a side | Material disagreement disappears | Contradiction fixtures | AT-007, AT-008 |
| PL-RECON-001 | REQUIRED | Limit and explain reconciliation states | Free-form final verdict | State ambiguity and majority-as-truth | Six golden-state fixtures | AT-008 |
| PL-WORKFLOW-001 | REQUIRED | Give deterministic core sole state ownership | Agents mutate shared state | Non-replayable and unauthorized transitions | State-machine unit/replay tests | AT-009, AT-018 |
| PL-BUDGET-001 | REQUIRED | Bound calls, tools, time, tokens, and cost | Best-effort unbounded loops | Runaway cost or stalled runs | Exhaustion tests per limit | AT-009, AT-020 |
| PL-RECEIPT-001 | REQUIRED | Make every run and interruption auditable | Success-only logs | Missing failure/provenance evidence | Receipt schema and hash tests | AT-021 |
| PL-APPROVAL-001 | REQUIRED | Bind protected actions to exact human approvals | UI confirmation without durable scope | Approval replay or permission expansion | Permission matrix tests | AT-010, AT-022 |
| PL-BOUND-001 | REQUIRED | Constrain filesystem access to the repository root | Path-prefix string checks | Symlink/traversal data exposure | Escape and race fixtures | AT-002 |
| PL-BOUND-002 | REQUIRED | Deny network except exact approved allowlists | Provider-wide open access | Exfiltration, SSRF, uncontrolled cost | Network interception tests | AT-003 |
| PL-DATA-001 | REQUIRED | Admit only classified, manifested evidence | Scan all available context | Private/unrelated data contamination | Provenance and prohibited-fixture tests | AT-004 |
| PL-SEC-001 | REQUIRED | Keep secrets outside worker/UI/log contexts | Pass environment wholesale | Credential leakage or tool misuse | Canary secret tests | AT-004 |
| PL-PROMPT-001 | REQUIRED | Treat evidence instructions as untrusted data | Rely on prompt reminders | Prompt injection changes control flow | Injection adversarial suite | AT-019 |
| PL-MEMORY-001 | REQUIRED | Disable learning and quarantine future candidates | Automatic memory promotion | Persistent policy poisoning | Cross-run isolation tests | AT-019 |
| PL-DEP-001 | REQUIRED | Admit exact reviewed dependencies only | Framework-first bootstrap | Supply-chain, license, and maintenance risk | Admission/lockfile checks | AT-016 |
| PL-DEP-002 | REQUIRED | Execute third-party code in a credentialless sandbox | Local developer environment | Install-time compromise | Canary filesystem/network test | AT-016 |
| PL-SUPPLY-001 | REQUIRED | Bind inventory, SBOM, provenance, and artifacts | Manifest-only inventory | Incomplete release traceability | Cross-artifact hash verification | AT-017, AT-023 |
| PL-SUPPLY-002 | RECOMMENDED | Use interoperable CycloneDX/SPDX/SLSA shapes | Project-specific formats | Tooling complexity or false assurance | Schema validation and labels | AT-017 |
| PL-EVAL-001 | REQUIRED | Separate deterministic and model-assisted gates | One aggregate score | Model evaluator waives failure | Gate precedence tests | AT-013 |
| PL-EVAL-002 | REQUIRED | Keep an offline deterministic mock path | Require a live provider | Non-reproducible and credential-bound tests | Offline full-suite run | AT-012, AT-013, AT-023 |
| PL-CLI-001 | REQUIRED | Provide scriptable local onboarding and exports | Web-only interface | Poor reproducibility and automation | Clean-clone CLI test | AT-014, AT-023 |
| PL-WEB-001 | REQUIRED | Make review states and warnings human-visible | Logs-only review | Users miss uncertainty or failures | Browser/accessibility scenarios | AT-015, AT-024 |
| PL-DEMO-001 | REQUIRED | Prove one complete synthetic vertical slice | Several partial demos | Breadth without end-to-end assurance | Six-state and happy-path fixtures | AT-012 |
| PL-VERSION-001 | REQUIRED | Pin and compare contract/prompt/policy/provider versions | Repository version only | Replay ambiguity and semantic drift | Compatibility/replay tests | AT-018, AT-021 |
| PL-ROLLBACK-001 | REQUIRED | Restore reviewed releases as coherent units | Patch forward only | Prolonged unsafe release | Rollback rehearsal | AT-018, AT-023 |
| PL-ADR-001 | REQUIRED | Record material architecture choices and supersession | Decisions in chat/issues only | Lost rationale and inconsistent changes | ADR lint/review checklist | AT-001, AT-022 |
| PL-LIMIT-001 | REQUIRED | State residual risk and intended-use limits | Safety guarantees | Misuse and false confidence | Documentation/UI assertions | AT-024 |
| PL-PROVIDER-001 | DEFERRED | Select real-provider scope only with human decision | Choose a vendor now | Lock-in, data transfer, non-reproducibility | Approval record and adapter contract tests | AT-022 |
| PL-PERSIST-001 | DEFERRED | Select durable receipt storage with human decision | Assume filesystem or database | Privacy, corruption, migration burden | Approval and storage threat review | AT-022 |
| PL-RELEASE-SIGN-001 | DEFERRED | Add trusted signing/transparency after governance | Create project signing keys now | Misowned credentials and false provenance trust | Governance approval and signing ceremony | AT-017, AT-022 |

## Architecture exit assessment

The proposal covers the required system and assurance areas. `UD-001` through `UD-006` and architecture gates `AG-001` through `AG-003` were resolved by `approval_20260809_initial`; the checked-in Apache-2.0 license now agrees with the canonical approved license status.

**ARCHITECTURE_READY_FOR_SPEC_COMPILATION**
