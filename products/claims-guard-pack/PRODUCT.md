# Claims Guard Pack - Product Specification

- **Product ID:** `claims-guard-pack`
- **Version:** `0.2.0`
- **Price:** `$39` one-time (packaged edition; checkout gated pending Polar upload)
- **Upstream Source:** `github.com/frankxai/agentic-business-os` (`packs/claims-guard-pack/`, MIT licensed, commit `ba404c30d0d3aff49586a1257b2e441f005aaf6e`)
- **Delivery Path:** `/delivery/claims-guard-pack`
- **Packaged Archive:** `products/claims-guard-pack/release/claims-guard-pack-v0.2.0.zip` (8 files)
- **Checksums:** `products/claims-guard-pack/MANIFEST.json` (per-file and archive SHA-256)
- **Payload patches:** three documented fixes over the pinned upstream commit, listed under `payloadPatches` in `MANIFEST.json`: the affiliate-disclosure check reads readable copy only (referral query strings no longer count as a disclosure), the CLI exits `2` with `no_supported_files` when a target yields no supported files, and Gate 2 accepts only external source URLs or named source markers as citations so relative navigation links cannot satisfy it. All carry regression tests in `tests/claims-guard.test.mjs`.

## Five Verification Gates Inside the Pack

1. **Gate 1 - Regulated & Earnings Claims (Zero Tolerance):** Flags unsupported earnings promises, unattributed market forecasts, and unverified customer outcome statements. Any hit is a hard fail that only a human rewrite clears.
2. **Gate 2 - Citation & Date Freshness:** Checks that vendor prices, commission percentages, and benchmark figures carry an `as of YYYY-MM` verification date and primary source URL.
3. **Gate 3 - Brand Voice & Editorial Restraint:** Flags em-dashes, rhetorical contrast formulas, ungrounded promotional adjectives, and `ALL CAPS` badge shouting.
4. **Gate 4 - Disclosure Completeness:** Confirms FTC/EU inline material-connection disclosures appear above the first monetized link alongside a named non-affiliate alternative.
5. **Gate 5 - Page Structure & Action Clarity:** Audits first-120-word clarity, single-primary-CTA discipline, and candid "Who should skip this" boundaries.

## Included Files (exactly the archived payload)

- `SKILL.md`: Drop-in skill file for Claude Code, Codex, OpenCode, Grok, and Cursor, with the five-gate procedure and claims-profile setup.
- `scripts/claims-guard.mjs`: Zero-dependency CLI (`--strict`, `--json`, exit code `0`/`1`).
- `fixtures/clean-launch-page.md` and `fixtures/failing-launch-page.md`: Deterministic passing and failing samples that exercise all five gates.
- `ci/claims-guard.yml`: Ready-to-copy GitHub Actions workflow gate.
- `tests/claims-guard.test.mjs`: `node --test` suite covering the five gates.
- `manifest.json` and `PRODUCT.md`: Versioned package manifest and scope boundaries.

## Verification (run from the repository root)

```bash
node scripts/package-pack.mjs --check
node --test products/claims-guard-pack/payload/tests/claims-guard.test.mjs
node products/claims-guard-pack/payload/scripts/claims-guard.mjs products/claims-guard-pack/payload/fixtures/clean-launch-page.md --strict
```

The clean fixture exits `0` with `Composite verdict: PASS`. The failing fixture exits `1` and reports Gate 1 to Gate 5 findings. `node scripts/package-pack.mjs` rebuilds the zip and manifest byte for byte from `products/claims-guard-pack/payload/`.

## Who Should Skip This

Skip this if you need formal legal review from a licensed attorney (this pack is an editorial checklist, never legal advice) or if you prefer cloning the MIT repo directly from GitHub.
