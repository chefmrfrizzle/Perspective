# Dependency admission 0003: GitHub Actions release gate

Status: APPROVED by `approval_20260809_live_decision_review`

| Action | Pinned commit | Purpose |
| --- | --- | --- |
| `actions/checkout` | `11d5960a326750d5838078e36cf38b85af677262` | Checkout the reviewed source |
| `actions/setup-node` | `49933ea5288caeca8642d1e84afbd3f7d6820020` | Install exact Node runtime and read-only pnpm cache |
| `pnpm/action-setup` | `b906affcce14559ad1aafd4ab0e942779e9f58b1` | Install exact pnpm version |

All actions are pinned to immutable upstream commits, receive read-only repository contents, and receive no application or provider secrets. The workflow installs with lifecycle scripts disabled and runs specification validation, formatting policy, type checking, runtime tests, evaluations, web/Worker tests, and the high-threshold dependency audit.

The no-action alternative was rejected because branch protection needs a repeatable merge gate. Floating tags were rejected because they permit unreviewed upstream changes. Rollback removes the workflow and required-check rule together.
