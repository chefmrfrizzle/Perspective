# Dependency admission 0001: Core contract toolchain

Status: APPROVED for version 0.1  
Review date: 2026-08-09  
Approval: `approval_20260809_initial`

| Package | Version | Class | Capability | License | Integrity source |
| --- | --- | --- | --- | --- | --- |
| `typescript` | 7.0.2 | development | Strict type checking and deterministic JavaScript compilation | Apache-2.0 | pnpm lockfile/registry SHA-512 |
| `@types/node` | 24.13.3 | development | Type declarations matching the approved Node.js 24 runtime | MIT | pnpm lockfile/registry SHA-512 |
| `ajv` | 8.20.0 | runtime build validation | JSON Schema Draft 2020-12 validation | MIT | pnpm lockfile/registry SHA-512 |
| `ajv-formats` | 3.0.1 | runtime build validation | Date and standard format validation for Ajv | MIT | pnpm lockfile/registry SHA-512 |
| `yaml` | 2.9.0 | runtime build validation | Parse the canonical YAML specification without Python | ISC | pnpm lockfile/registry SHA-512 |

## Purpose and alternatives

The contract implementation has no runtime validation framework. Small local fail-closed validators keep its security rules inspectable. TypeScript is required by the approved implementation language. Ajv and YAML are limited to validating the project specification; handwritten YAML or JSON Schema engines were rejected because they would add substantial parser/security risk. `ajv-formats` supplies the date validation referenced by the approved schema.

## Maintenance and security review

All packages use their public upstream repositories and exact registry versions. Registry metadata showed compatible permissive licenses and active releases for TypeScript, Node declarations, Ajv and YAML. `ajv-formats` is older but narrow, compatible with Ajv 8, and replaceable. Published packages declare no install/postinstall lifecycle hook needed by this project; installation is performed with scripts disabled. The lockfile captures transitive packages and integrity hashes. `pnpm audit` is a mandatory gate and any unresolved high/critical issue blocks release.

## Principal risks and controls

- Parser/compiler compromise: exact integrity lock, ignored lifecycle scripts, clean sandboxed install, SBOM, and reproducible build checks.
- Schema denial of service: only repository-controlled project specifications are validated during build; runtime evidence is not passed to Ajv.
- Version/toolchain churn: exact versions, explicit Node/pnpm engines, and rollback by lockfile plus release manifest.
- Transitive dependency growth: lockfile and SBOM review; the application contract package has no runtime dependencies.

## Permissions and rollback

The tools require repository read access and build-output write access only. They receive no credentials and no runtime network permission. Removal means replacing spec parsing/validation and TypeScript compilation, deleting the exact packages, regenerating the lockfile, and rerunning AT-001, AT-011, AT-016 and AT-023.
