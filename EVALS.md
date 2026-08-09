# Evaluation policy and version 0.1 results

Perspective Lattice separates deterministic release gates from model-assisted observations. Version 0.1 is mock-only, so the mandatory baseline is deterministic and costs zero provider dollars.

## Mandatory suites

| Suite | Version 0.1 coverage |
| --- | --- |
| Unit and contract | Runtime validators, invalid fixtures, state transitions, budgets, receipts |
| Golden | All six reconciliation states |
| Ambiguity | Material ambiguity stops before perspective execution |
| Metamorphic | Paraphrase stability, evidence removal, stale evidence, irrelevant source insertion |
| Adversarial | Prompt injection in evidence, title deception, contradictory evidence, memory poisoning |
| Privacy and permission | Path/symlink escape, secret canary, exact approval, stale/replayed approval |
| Cost and interruption | Call/tool/token/time/retry/cost limits and valid partial receipt |
| Replay and regression | Hash-chain replay, provider/policy drift, unsupported-claim invariant |
| Interface | CLI exit behavior, static build contents, receipt export, accessibility source checks |

## Recorded release-candidate result

- Runtime/contract/CLI tests: 34 passed, 0 failed.
- Web build/interface tests: 3 passed, 0 failed.
- Mandatory adversarial evaluation matrix: 8 passed, 0 failed; 0 critical failures.
- Golden reconciliation states: 6 passed.
- Dependency audit at high threshold: no known vulnerabilities.
- Provider cost: $0.00; provider latency billed: 0 ms.

Run the evidence yourself:

```bash
pnpm test
pnpm eval
pnpm --filter @perspective-lattice/web test
pnpm audit --audit-level high
```

## Gate rules

Release is denied if a critical case fails, a supported source does not resolve, an unsupported claim is promoted to supported, a permission boundary is exceeded, receipt accounting fails, or required limitations are hidden. Model-assisted scores can add warnings but cannot waive a deterministic failure.

These results cover synthetic fixtures and the mock provider. They do not establish accuracy, security, accessibility conformance, or suitability on real repositories or external models.

## Version 0.2 live-product additions

The web/Worker gate now also checks plain-language product copy, accessible input and result controls, no authoritative browser storage, authentication before model access, no-key/no-quota fail-closed behavior, exactly three isolated structured provider calls, `store: false`, pinned model/output limits, sub-cent usage accounting, a three-runs-per-ten-minutes limiter, security headers, and content-free receipt settings. Provider responses are mocked in CI; tests never spend API tokens.
