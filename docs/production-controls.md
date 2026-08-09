# Production controls for live decision review

Status: REQUIRED by ADR 0002

## Authentication and authorization

The production Site remains private and requires platform sign-in. Every API request is authorized server-side using `oai-authenticated-user-id`; a missing identity is rejected before parsing content or calling OpenAI. Client-supplied identity fields are ignored.

## Cost and rate limits

| Control | Limit | Failure behavior |
| --- | --- | --- |
| Reviewer calls | exactly 3 | partial result is explicit if a call fails |
| Model | `gpt-5-mini-2025-08-07` | unknown model substitution is forbidden |
| Output | 550 tokens per reviewer | incomplete output fails visibly |
| Run reservation | $0.02 | no call begins without reservation |
| Daily budget | $0.25 per authenticated user | HTTP 429 before provider access |
| Burst limit | 3 runs per 10 minutes | HTTP 429 with retry time |
| Request body | 64 KB | HTTP 413 |
| Provider timeout | 20 seconds per reviewer | failure/partial result is explicit |

Provider usage is settled against the reservation after completion. Cost is estimated from returned input and output token counts using the pinned model's documented rates.

## Input and network boundaries

Questions, background, individual sources, total source material, source count, file type, and upload size are bounded in both UI and Worker. Text documents are decoded in the browser; unsupported binary formats are rejected. Runtime link acquisition allows only HTTPS, default ports, no URL credentials, no redirects, text-like responses, and exact configured hosts. Public repository input accepts only `github.com/owner/repository` and admits the repository README.

Supporting content is wrapped as untrusted material and cannot change prompts, roles, capabilities, budgets, or authority.

## Storage and retention

Perspective Lattice does not persist questions, background, document bytes, fetched source contents, perspective outputs, recommendations, or review records. The OpenAI request sets `store: false`. D1 stores only pseudonymous quota windows, request counts, input character totals, reserved cost, actual estimated cost, and timestamps. Rows older than 35 days are removed opportunistically. Users explicitly download any review record they want to keep.

## Monitoring

Worker logs contain a random request identifier, outcome, call/source counts, token totals, estimated cost, and latency. Logs must not contain the authenticated user ID, pseudonymous hash, question, document text, URL content, model output, API key, or approval material. Operational alerts should watch failed reviews, quota settlement failures, latency, and unexpected cost.

## Required secrets

- `OPENAI_API_KEY`: project-scoped OpenAI API key, stored only as a hosted secret.
- `USAGE_HASH_SALT`: random hosted secret used to pseudonymize the platform user identifier.

No secret belongs in source, browser code, a URL, a receipt, or a D1 row.
