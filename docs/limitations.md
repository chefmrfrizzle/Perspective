# Limitations and intended-use boundaries

Status: Required version 0.1 disclosure

Perspective Lattice cannot eliminate hallucinations, prove that all relevant evidence was supplied, or guarantee that a supported claim is ultimately true. It is an evidence-oriented review harness, not an oracle.

## Epistemic limitations

- Independent perspectives can share training data, provider behavior, prompts, or common blind spots and therefore produce correlated errors.
- Consensus is not evidence. Even unanimous results can be wrong.
- A resolvable citation may not entail the exact claim. Entailment validation can itself fail or be contested.
- Evidence may be incomplete, forged, stale, selectively supplied, or outside the admitted package. The system can surface known gaps but cannot discover every missing fact while offline.
- Claim normalization can split, merge, or paraphrase propositions incorrectly.
- Contradiction detection is incomplete, particularly across scope, time, terminology, and implicit assumptions.
- Model-assisted evaluators can hallucinate, miss attacks, or correlate with the model being evaluated. They cannot waive deterministic failures.
- Confidence scores are not calibrated truth probabilities and remain separate from verification status.

## Reproducibility limitations

- External providers may change models behind a stable name, return nondeterministic output, apply undisclosed moderation, or report usage differently.
- Exact replay is limited to deterministic state, contract, mock-provider, and fixture behavior. A real-provider replay records drift; it cannot guarantee identical prose.
- Operating-system path, sandbox, timing, and browser differences can expose behavior not covered by one platform's tests.
- A local, unsigned provenance statement demonstrates internal consistency but not a trusted publisher identity.

## Security and privacy limitations

- Secret scanning is heuristic and can miss credentials or flag harmless strings.
- Redaction can remove context or fail on unrecognized sensitive data.
- Application confinement cannot defend against a fully compromised host, privileged local process, malicious operating system, or compromised runtime/toolchain.
- Approved network providers necessarily receive the explicitly approved request content; provider retention and jurisdiction must be reviewed before use.
- Prompt-injection controls reduce control-flow impact but cannot guarantee generated prose is uninfluenced by malicious content.
- Dependency review and vulnerability databases cannot reveal every supply-chain compromise or undisclosed flaw.

## Product limitations

- Version 0.1 supports one synthetic software-issue-triage demonstration, not general autonomous work.
- The synthetic demonstration does not establish performance on real repositories, regulated data, or adversarial production traffic.
- Learning, automatic policy modification, fine-tuning, arbitrary shell execution, and autonomous external publication are out of scope.
- Medical, legal, financial, employment, eligibility, religious, and physical-control decisions are excluded.
- The system does not autonomously publish, communicate externally, spend money, deploy, delete data, or expand permissions.
- Accessibility testing in v0.1 is basic and cannot establish conformance with every assistive technology or accessibility standard.
- Cost ceilings bound configured usage, not every external fee or delayed provider charge.

## Operational limitations

- Version 0.1 is intentionally mock-only and does not establish the privacy or reproducibility properties of a real model provider.
- The version 0.2 product sends explicitly submitted content to OpenAI when live AI is configured. `store: false` disables response storage, but users must still review OpenAI's current API data controls and organizational requirements before submitting sensitive data.
- Public-source fetching starts with a narrow host allowlist and GitHub README ingestion. PDF, Word, image, private repository, arbitrary URL, and authenticated repository ingestion are not supported.
- Daily budgets and rate limits bound Perspective Lattice requests; OpenAI organization-level spend limits remain a separate required control.
- Receipts are ephemeral until explicitly exported; closing or refreshing a client can lose an unexported receipt.
- File-based receipts can be deleted or modified by a user with repository access; a database adds its own privacy, migration, and operations risks.
- Rollback can restore project-controlled artifacts, but not external provider behavior or data already released after approval.

## Required presentation

The CLI, playground, documentation, and exported receipt MUST display relevant limitations, failed gates, evidence gaps, and non-deterministic-provider use (`PL-LIMIT-001`). Unsupported, inferred, contested, stale, and out-of-scope claims must remain visually and structurally distinct from `SUPPORTED` claims. No release material may claim zero hallucinations, guaranteed correctness, or safety-critical suitability.

Verification: documentation assertions, UI scenarios, and receipt fixtures in `AT-024`.
