# Agentic Income Blueprint (`v3.0.1`, `$67`) — Pre-Flight Fulfillment Receipt (2026-12-27)

Date: 2026-12-27  
Branch: `agent/antigravity/blueprint-checkout-dryrun-20261226`  
Status: **Pre-flight manifest & static checks PASS — checkout remains fail-closed. Zero live payment mutations, zero env changes, zero git-history extraction.**

> **P0 Security Escalation (Founder Decision Required):** `frankxai/agenticincome` is a **public** GitHub repository. Pre-existing git history predating PR `#240` still retains the paid Blueprint v3.0.1 payload blobs. This verifier was refactored to **remove all git-history extraction and historical commit SHA pointers**. Do **not** rewrite git history automatically. Frank must authorize a separate remediation decision (private artifact source, repo visibility or controlled history purge, and buyer-link hygiene).

---

## 1. Machine-Verified Checks (`PASS`)

| Check | Command / Evidence | Result |
|---|---|---|
| Live fail-closed API probe (no `Origin`, 2026-12-26) | `POST https://www.agenticincome.ai/api/checkout` | `HTTP 403 {"ok":false,"reason":"origin_not_allowed"}` |
| Live fail-closed API probe (same `Origin`, 2026-12-26) | `POST https://www.agenticincome.ai/api/checkout` + `Origin: https://www.agenticincome.ai` | `HTTP 503 {"ok":false,"reason":"checkout_unconfigured","productId":"blueprint","status":"for sale — private delivery via Polar"}` |
| Catalog ↔ manifest parity | `products/catalog.json` vs `products/blueprint/paid-hashes.json` | **7/7 exact path match** (`$67` / `6700` cents, `/delivery/blueprint`) |
| Public working-tree hygiene | `node scripts/verify-blueprint-fulfillment.mjs --json` | **Clean** (`workingTreeCleanOfPaidPayload: true`; `manifestSchemaValid: true`; zero git-history reads) |
| Polar source markers (`lib/polar.ts`) | `checkPolarFailClosedSource()` (`static_source_indicators_only`) | **7/7 static indicators present** (`PURCHASABLE_STATUS_PREFIX`, `CHECKOUT_RELEASE` sandbox/live only, `POLAR_ACCESS_TOKEN`, `POLAR_SUCCESS_URL`, `POLAR_PRODUCT_ID_BLUEPRINT`, `sandbox-api.polar.sh/v1`) |
| Automated unit tests (public CI safe) | `node --test tests/blueprint-fulfillment.test.mjs` | **7/7 pass** (5 synthetic private-bundle/hazard/CLI fixtures in `os.tmpdir()` + 2 live-repo manifest/static checks; zero git-history dependency) |

*Certification boundary:* The regex checks on `lib/polar.ts` are **`static_source_indicators_only`**. They confirm source markers exist, not runtime behavior. Run `tests/polar-buy-path.test.mjs` (requires `node_modules` / `next`) and `tests/polar-checkout.test.mjs` for behavioral checkout verification.

---

## 2. Private Artifact Verification Workflow

Run the actual 7-file paid bundle check strictly against a **private local directory outside the repository**:

```sh
node scripts/verify-blueprint-fulfillment.mjs --artifact-dir <private-local-dir-outside-repo> --json
```

The script rejects any `--artifact-dir` located inside `repoRoot`, copies files into `os.tmpdir()`, checks `sha256`, `bytes`, and `lines` against `products/blueprint/paid-hashes.json`, and deletes the temp directory in `finally`.

Expected manifest paths (`7` files, `$67` SKU): `00-README.md`, `operating-desk-architecture.md`, `coding-tool-comparison-matrix.md`, `recurring-payer-catalog.csv`, `offer-and-waitlist-ladder.md`, `polar-fulfillment-checklist.md`, and `MANIFEST.json`.

---

## 3. Known Hazards Blocking Naive Packaging

1. **`[P0 — pre-existing public history]`:** Paid v3.0.1 files remain recoverable from public git history predating `#240` (escalated to Frank above; zero automated history rewrite).
2. **`[P0 — external rail conflict]`:** Whop `prod_9sNmgyizULCjX` (`$67`) is reported exposed with stale `v3` delivery — disable or reconcile before sending traffic (single-rail mutual exclusion rule).
3. **`[P1 — working-tree packaging hazard]`:** Superseded v2 files (`AGENTIC_INCOME_BLUEPRINT.md`, `product-kit.md`, `service-kit.md`, `system-kit.md`) still remain inside `products/blueprint/` on `origin/main`. Never zip the working directory blindly.
4. **`[P1 — runbook drift]`:** `ops/POLAR-SETUP.md` §4 still tells operators to upload `income-architecture-blueprint-v2.zip` (4 files) instead of the verified 7-file `v3.0.1` bundle.
5. **Open PR reconciliation:** `agenticincome#246` sets Blueprint status to checkout closed (conflicting with `origin/main`'s `"for sale"`), `#237` adds terms/refund pages, and `#250` aligns one answer per offer.

---

## 4. Exact 5-Step Founder Gate (Doctrine 0 — Required Before Live Sale)

1. **Resolve P0 public-history exposure & disable Whop `prod_9sNmgyizULCjX`:** Authorize the repo-history/visibility decision and ensure only one checkout rail exists for `blueprint`.
2. **Validate & upload the private 7-file `v3.0.1` bundle:** Run `--artifact-dir <private-local-dir>` locally (never zip the leftover v2 working directory) and upload the verified zip plus single files to Polar `File Downloads`.
3. **Run Polar Sandbox first:** Set `POLAR_SERVER=sandbox`, `CHECKOUT_RELEASE=sandbox`, sandbox `POLAR_ACCESS_TOKEN`, `POLAR_PRODUCT_ID_BLUEPRINT`, and `POLAR_SUCCESS_URL=https://agenticincome.ai` in Vercel Preview/Staging, complete 1 test-card purchase, and verify `/checkout/success` → `/delivery/blueprint`.
4. **Confirm EU consumer compliance BEFORE live sales:** Merge `#237` (terms/refunds) and confirm EU Dir. 2023/2673 withdrawal button + Art. 16(m) digital-content waiver copy.
5. **Flip production only after Steps 1–4 pass:** Set production Polar vars with `CHECKOUT_RELEASE=live` (note: `lib/polar.ts` recognizes only `sandbox` and `live` — `production` leaves checkout closed), redeploy, complete 1 live purchase + refund check, and record the settled receipt.

*Integrity vs. correctness note:* SHA-256 verification proves byte integrity against `paid-hashes.json`. It does **not** prove buyer demand, legal compliance, or editorial freshness inside the documents.
