# ADR 0002: Cost-capped live decision review

- Status: ACCEPTED
- Date: 2026-08-09
- Approval: `approval_20260809_live_decision_review`
- Scope: authenticated product workflow beyond the version 0.1 mock baseline
- Supersedes: the mock-only product boundary in UD-003 and ADR 0001; the mock test baseline remains required
- Requirements: PL-PROVIDER-001, PL-BUDGET-001, PL-PRIVACY-001, PL-APPROVAL-001

## Context

The architecture demonstration proves the assurance mechanics but does not give a nontechnical user a recognizable job. The requested product must accept a real decision, add supporting material, run genuinely different reviews, return a useful next move, and prevent unexpected API spend.

## Decision

Perspective Lattice is a private, authenticated decision-review product for founders, maintainers, and small teams considering a consequential but reversible choice.

1. The primary input is one decision or question plus optional context.
2. Supporting material may be pasted text, bounded text documents, approved public documentation links, or a public GitHub repository README.
3. Exactly three independent OpenAI Responses API calls implement literal, practical, and risk perspectives. They execute in parallel and never receive one another's output.
4. The provider model is pinned to `gpt-5-mini-2025-08-07`, uses minimal reasoning, structured output, `store: false`, and at most 550 output tokens per perspective.
5. Reconciliation is deterministic; there is no fourth model call and agreement cannot promote a claim to `SUPPORTED`.
6. Each run reserves at most $0.02, each authenticated user is capped at $0.25 per UTC day, and no more than three runs may begin in ten minutes.
7. Raw questions, documents, source content, model output, and receipts are not stored by Perspective Lattice. D1 stores only a pseudonymous user hash, window, counts, input character totals, and estimated cost for 35 days or less.
8. Authentication uses the private Sites sign-in boundary and server-provided authenticated-user header. Client identity is never trusted.
9. Runtime network access is limited to `api.openai.com` and the explicit public-source allowlist. Arbitrary hosts, non-HTTPS URLs, redirects, credentials in URLs, and non-text responses are denied.
10. Monitoring emits content-free structured operational events. The exported review record remains user-controlled.

## Cost rationale

Three small structured calls preserve the original independence thesis. With the pinned public rates and configured token limits, ordinary runs should remain below one cent; the server reserves two cents so a run cannot silently exceed the product budget. The daily budget is enforced before any provider call.

## Alternatives

- One large model call was rejected because it would simulate, rather than preserve, independent perspectives.
- A fourth model reconciliation call was rejected because it adds cost and could hide disagreement.
- A premium frontier model was rejected because the job is well-defined and cost is the primary requirement.
- Raw document and receipt storage was rejected because it adds privacy and breach exposure without being necessary for the first real workflow.
- Arbitrary URL fetching was rejected because safe SSRF controls require a narrower approved-source policy.

## Verification and rollback

Worker tests verify authentication, no-key and no-quota fail-closed behavior, three isolated calls, structured output, provider storage disabled, rate limits, cost reporting, source bounds, security headers, and no browser persistence. Rollback restores the prior mock-only Sites version and removes the OpenAI secret and D1 binding.
