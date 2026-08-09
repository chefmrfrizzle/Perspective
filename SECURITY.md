# Security policy

Perspective Lattice 0.1 is a pre-alpha assurance harness, not a security boundary for hostile host systems and not a production autonomous agent.

## Supported version

Security fixes target the current `main` branch and the latest tagged pre-alpha release. Older pre-alpha commits receive no guaranteed backports.

## Reporting a vulnerability

Do not open a public issue for an unpatched vulnerability, credential, private record, or exploit that could endanger users. Use GitHub's private vulnerability-reporting feature for `chefmrfrizzle/Perspective`. Include the affected commit, minimal synthetic reproduction, expected boundary, observed result, and impact. Do not include real secrets or private data.

If private reporting is unavailable, open a public issue containing only a request for a private contact channel; omit exploit details.

## Version 0.1 baseline and version 0.2 product boundaries

- The supported demonstration uses the deterministic mock provider and synthetic fixtures only.
- The private product requires platform authentication, server-side quota reservation, and a hosted OpenAI secret before any live provider call.
- Live requests use the pinned cost-sensitive model, three bounded calls, `store: false`, exact source allowlists, content-free logs, and usage-only D1 counters.
- Network access is denied by default. Evidence cannot grant tools, network, filesystem, secret, or approval capabilities.
- Filesystem operations must remain under the resolved repository root; parent, sibling, home, and symlink escapes are rejected.
- Protected actions require current, exact, artifact-bound approval. Stale, replayed, widened, or mismatched approvals are denied.
- Receipts are ephemeral unless exported and are scanned for secret-like values before release.
- Memory candidates are quarantined; automatic learning and production-policy mutation are disabled.

The threat model is in `docs/threat-model.md`. Known limitations are in `docs/limitations.md`.

## Release security gate

A release is blocked by any critical evaluation failure, unresolved supported source, unsupported-to-supported promotion, permission excess, detected secret/private fixture, unreviewed dependency, high-severity known vulnerability, or missing limitation disclosure.

Security tooling and vulnerability databases are incomplete. Passing these checks does not prove the absence of vulnerabilities.
