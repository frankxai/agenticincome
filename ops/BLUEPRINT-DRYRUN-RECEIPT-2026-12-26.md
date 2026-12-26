# Agentic Income Blueprint (`v3.0.1`, `$67`) — Dry-Run Fulfillment Receipt (2026-12-26)

Date: 2026-12-26  
Branch: `agent/antigravity/blueprint-checkout-dryrun-20261226`  
Base `origin/main` SHA: `9d8af0eb64ca7f045462ec2f73e5b6b5ab91ab91`  
Verified `v3.0.1` history commit (`9797e84~1`): `06d5cd815733c4470b2ce0ea22a9b41ac60ef4d4`  
Status: **Dry-run PASS — checkout remains fail-closed. Zero live payment mutations, zero env changes, zero paid files restored to the git working tree.**

---

## 1. Machine-Verified Checks (`PASS`)

| Check | Command / Evidence | Result |
|---|---|---|
| Live fail-closed API probe (no `Origin`) | `POST https://www.agenticincome.ai/api/checkout` | `HTTP 403 {"ok":false,"reason":"origin_not_allowed"}` |
| Live fail-closed API probe (same `Origin`) | `POST https://www.agenticincome.ai/api/checkout` + `Origin: https://www.agenticincome.ai` | `HTTP 503 {"ok":false,"reason":"checkout_unconfigured","productId":"blueprint","status":"for sale — private delivery via Polar"}` |
| Catalog ↔ manifest parity | `products/catalog.json` (`blueprint.delivery.files`) vs `products/blueprint/paid-hashes.json` | **7/7 exact path match** (`$67` / `6700` cents, `/delivery/blueprint`) |
| Historical `v3.0.1` payload SHA-256 verification | `node scripts/verify-blueprint-fulfillment.mjs --json` | **7/7 exact `bytes`, `lines`, and `sha256` match** against `06d5cd815733c4470b2ce0ea22a9b41ac60ef4d4` inside `os.tmpdir()`; `tempDirCleanedUp: true` |
| Polar fail-closed source contract (`lib/polar.ts`) | `checkPolarFailClosedSource()` | **6/6 pass** (`PURCHASABLE_STATUS_PREFIX`, `CHECKOUT_RELEASE`, `POLAR_ACCESS_TOKEN`, `POLAR_SUCCESS_URL`, explicit `POLAR_PRODUCT_ID_BLUEPRINT` map, `sandbox-api.polar.sh/v1`) |
| Automated unit tests | `node --test tests/blueprint-fulfillment.test.mjs` | **4/4 pass** (including simulated SHA-256 corruption detection) |

---

## 2. Verified Payload Digests (`v3.0.1`, read from `9797e84~1`)

| File | Bytes | Lines | SHA-256 Match |
|---|---:|---:|---|
| `products/blueprint/00-README.md` | `9,168` | `107` | `PASS` |
| `products/blueprint/operating-desk-architecture.md` | `12,385` | `179` | `PASS` |
| `products/blueprint/coding-tool-comparison-matrix.md` | `12,989` | `149` | `PASS` |
| `products/blueprint/recurring-payer-catalog.csv` | `4,126` | `13` | `PASS` |
| `products/blueprint/offer-and-waitlist-ladder.md` | `11,900` | `166` | `PASS` |
| `products/blueprint/polar-fulfillment-checklist.md` | `16,951` | `218` | `PASS` |
| `products/blueprint/MANIFEST.json` | `3,277` | `71` | `PASS` |

*Repo hygiene note:* Paid files are **not** written back into the working tree; they remain outside the working tree per commit `9797e84` (`feat(blueprint): move paid payload out of the public tree (#240)`).

---

## 3. Detected Hazards Blocking Naive Packaging

1. **`[P0] LEGACY_V2_FILES_IN_TREE`:** Superseded v2 files (`AGENTIC_INCOME_BLUEPRINT.md`, `product-kit.md`, `service-kit.md`, `system-kit.md`) still remain inside `products/blueprint/` on `origin/main`. Never zip the working directory blindly.
2. **`[P1] STALE_POLAR_SETUP_V2_REF`:** `ops/POLAR-SETUP.md` §4 still tells operators to upload `income-architecture-blueprint-v2.zip` (4 files) instead of the verified 7-file `v3.0.1` bundle.
3. **`[P0 external]`:** Whop `prod_9sNmgyizULCjX` (`$67`) is reported exposed with stale `v3` delivery — disable or reconcile before sending traffic (single-rail mutual exclusion rule).
4. **Open PR reconciliation:** `agenticincome#246` sets Blueprint status to checkout closed (conflicting with `origin/main`'s `"for sale"`), `#237` adds terms/refund pages, and `#250` aligns one answer per offer.

---

## 4. Exact 5-Step Founder Gate (Doctrine 0 — Required Before Live Sale)

1. **Disable/reconcile Whop `prod_9sNmgyizULCjX`** so only one checkout authority exists for `blueprint`.
2. **Assemble & upload the verified 7-file `v3.0.1` bundle** from commit `06d5cd815733c4470b2ce0ea22a9b41ac60ef4d4` (never the leftover v2 directory files!) into Polar `File Downloads` + single files for mobile buyers.
3. **Run Polar Sandbox first:** set `POLAR_SERVER=sandbox`, `CHECKOUT_RELEASE=sandbox`, sandbox `POLAR_ACCESS_TOKEN`, `POLAR_PRODUCT_ID_BLUEPRINT`, and `POLAR_SUCCESS_URL=https://agenticincome.ai` in Vercel Preview/Staging, complete 1 test-card purchase, and verify `/checkout/success` → `/delivery/blueprint`.
4. **Confirm EU consumer compliance copy:** merge `#237` (terms/refunds) and confirm EU Dir. 2023/2673 withdrawal button + Art. 16(m) digital-content waiver copy.
5. **Flip production only after Steps 1–4 pass:** set production Polar vars + `CHECKOUT_RELEASE=live`, redeploy, complete 1 live purchase + refund check, and record the settled receipt.

*Integrity vs. correctness note:* SHA-256 verification proves byte integrity against `paid-hashes.json` (`06d5cd815733c4470b2ce0ea22a9b41ac60ef4d4`). It does **not** prove buyer demand, legal compliance, or editorial freshness inside the documents.
