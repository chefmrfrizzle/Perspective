# Dependency admission 0002: Web playground and Sites toolchain

Status: APPROVED for version 0.2 pre-alpha
Review date: 2026-08-09
Approval: `approval_20260809_complete_all_prompts`

## Admitted direct packages

| Package | Version | Class | Purpose | License |
| --- | --- | --- | --- | --- |
| `react`, `react-dom` | 19.2.8 | runtime | Component rendering | MIT |
| `vite` | 8.2.1 | build | Deterministic application bundling | MIT |
| `@vitejs/plugin-react` | 6.0.5 | build | React compilation | MIT |
| `@types/react`, `@types/react-dom` | 19.2.18, 19.2.4 | development | Static React type declarations | MIT |

Registry integrity hashes are captured in `pnpm-lock.yaml`. Direct metadata review found no required preinstall/install/postinstall lifecycle hooks for these packages. Installation uses scripts disabled and `pnpm audit` is a mandatory gate.

## Need and alternatives

The approved deliverable requires a local responsive web playground and a hosted decision-review product. React and Vite supply the smallest reviewed interactive build; the retained Sites metadata plugin and a minimal Worker satisfy the Cloudflare-compatible output contract. Version 0.2 uses the hosting platform's native `fetch`, authentication headers, secrets and D1 binding, so it adds no model SDK or database package. Vinext/RSC, image optimization, Tailwind, Drizzle, database libraries, loading-skeleton code, and starter lint stacks remain intentionally excluded as unrelated or audit-blocked.

## Principal risks and controls

The original Sites starter versions were rejected after `pnpm audit` found high-severity advisories. Even after direct upgrades, Vinext still required an unpatched `image-size` release, so the Vinext/RSC/image path was removed instead of exempted. The smaller static graph is exact-locked; lockfile verification, license inventory, SBOM, vulnerability audit, build isolation, and rollback remain mandatory. No package receives credentials. Only the Worker receives a server-side OpenAI secret and bounded network permission for the approved model endpoint and exact source-host allowlist; browser code receives neither.

## Rollback

Restore the prior lockfile and web source as one release unit. Remove the OpenAI secret and D1 binding to disable the live path. A replacement must preserve offline fixtures, accessibility checks, receipt download, Worker-compatible `dist/server/index.js`, and AT-014/AT-015/AT-023/AT-024.
