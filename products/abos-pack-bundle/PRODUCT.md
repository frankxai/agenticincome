# Agentic Business OS Pack Bundle - Product Specification

- **Product ID:** `abos-pack-bundle`
- **Version:** `0.2.0`
- **Price:** `$99` one-time (packaged 4-pack bundle; checkout gated pending Polar upload)
- **Upstream Source:** `github.com/frankxai/agentic-business-os` (`packs/`, MIT licensed, commit `ba404c30d0d3aff49586a1257b2e441f005aaf6e`)
- **Delivery Path:** `/delivery/abos-pack-bundle`
- **Packaged Archive:** `products/abos-pack-bundle/release/abos-pack-bundle-v0.2.0.zip` (23 entries: 22 pack files plus the bundle `MANIFEST.json`)
- **Checksums:** `products/abos-pack-bundle/MANIFEST.json` (per-file and archive SHA-256)

## What is inside

Four standalone packs with their zero-dependency Node CLIs, fixtures, workflow template and tests, plus the bundle index and verifier:

1. `claims-guard-pack/` ($39 standalone): `SKILL.md`, `manifest.json`, `PRODUCT.md`, `scripts/claims-guard.mjs`, `fixtures/` (clean and failing samples), `ci/claims-guard.yml`, `tests/claims-guard.test.mjs`. Five-gate pre-publish copy audit.
2. `business-intelligence-pack/`: `SKILL.md`, `manifest.json`, `scripts/bi-vault.mjs`. Decision record structure, staleness and secret-leak checks.
3. `design-contract-pack/`: `SKILL.md`, `manifest.json`, `scripts/check-design-contract.mjs`. Validates a `design.md` + `taste.md` pair for tokens, heading and refusal list.
4. `weekly-rhythm-pack/`: `SKILL.md`, `manifest.json`, `scripts/weekly-rhythm.mjs`. Monday plan 3-item cap and Friday review structure checks.
5. Bundle root: `registry.json`, `MANIFEST.json`, `README.md`, `PRODUCT-BUNDLE.md`, `scripts/abos-check.mjs` (integrity verifier and manifest builder), `tests/bundle.test.mjs`.

## Verification (run from the repository root)

```bash
node scripts/package-pack.mjs --check
node products/abos-pack-bundle/payload/scripts/abos-check.mjs --verify-manifest
node --test products/abos-pack-bundle/payload/tests/bundle.test.mjs
node --test products/abos-pack-bundle/payload/claims-guard-pack/tests/claims-guard.test.mjs
```

## Transparent Bundle Math & Boundaries

- **Skill files, not hosted SaaS:** These files instruct local AI coding tools and run as zero-dependency Node scripts on Node 20+. There is no hosted dashboard, no login wall and no recurring fee.
- **Public MIT source:** Every underlying file lives openly in `frankxai/agentic-business-os`. Purchase this bundle when you want the version-pinned, checksummed `.zip` archive ready to drop into a fresh repository.
- **Documented payload patches:** the bundled `claims-guard-pack` carries the same reviewed fixes as the standalone pack (affiliate disclosure reads readable copy only; the CLI exits 2 when no supported files are found; Gate 2 citations require an external source URL or named source marker); `business-intelligence-pack/scripts/bi-vault.mjs` now consumes `--max-age-days` instead of treating its value as a file target, exits 2 when no records are found, and rejects impossible calendar dates as validation errors; `weekly-rhythm-pack/scripts/weekly-rhythm.mjs` validates Friday reflection sections independently instead of matching incidental keywords. Regression tests are in `tests/bundle.test.mjs` and the embedded claims tests, and the bundle `MANIFEST.json` is rebuilt to match. See `payloadPatches` in `products/abos-pack-bundle/MANIFEST.json`.
