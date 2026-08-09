# Dependency admission 0002: Web playground and Sites toolchain

Status: APPROVED for version 0.1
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

The approved deliverable requires a local responsive web playground and a hosted demonstration. React and Vite supply the smallest reviewed interactive build; the retained Sites metadata plugin and a minimal static Worker satisfy the Cloudflare-compatible output contract. A database-backed framework was rejected because receipts are export-only. Vinext/RSC, image optimization, Tailwind, Drizzle, database tooling, loading-skeleton code, and starter lint stacks are intentionally removed as unrelated or audit-blocked.

## Principal risks and controls

The original Sites starter versions were rejected after `pnpm audit` found high-severity advisories. Even after direct upgrades, Vinext still required an unpatched `image-size` release, so the Vinext/RSC/image path was removed instead of exempted. The smaller static graph is exact-locked; lockfile verification, license inventory, SBOM, vulnerability audit, build isolation, and rollback remain mandatory. No package receives credentials or runtime external-network permission.

## Rollback

Restore the prior lockfile and web source as one release unit. A replacement must preserve the offline fixtures, accessibility checks, receipt download, Worker-compatible `dist/server/index.js`, and AT-014/AT-015/AT-023/AT-024.
