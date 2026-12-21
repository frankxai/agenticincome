# Knowledge base alignment: Agentic Income Blueprint (2026-12-21)

Branch `agent/claude/blueprint-kb-alignment`, cut from `agent/claude/blueprint-private-delivery` at `949abfacde56bcc3024a1f1d8ba46d1d0c6f2267`.

Measured state: checkout for the Blueprint is closed on purpose. `GET /api/checkout?offer=blueprint` answers 302 to `/offers/blueprint#request-access`, and the offer page says "Purchases are currently closed." The Polar product has no delivery benefit yet.

## Where the Blueprint's status, price, delivery and version are stated

| Place | Field | What it says now (after this branch) | Agrees? |
| --- | --- | --- | --- |
| `products/catalog.json` | status | built - private file delivery pending a Polar test purchase; checkout closed | Yes. Changed on this branch. It said "for sale - private delivery via Polar" before. |
| `products/catalog.json` | price | `price_cents` 6700, one-time | Yes |
| `products/catalog.json` | delivery | `polar-file-download`, desk `/delivery/blueprint`, 7 files, hashes in `products/blueprint/paid-hashes.json` | Yes. The 7 listed files are absent from the tree on purpose (private delivery). |
| `products/catalog.json` | license | Personal license, not for resale or redistribution | Yes. Unchanged. |
| `lib/polar.ts` (`catalogRefusal`, `isCheckoutLive`) | sale gate | Returns `checkout_gated` for the Blueprint, so both checkout paths refuse whatever the env | Yes |
| `lib/offers.ts` (Blueprint offer) | price, delivery, CTA | `$67`, desk `/delivery/blueprint`, CTA "Reserve Blueprint access", checkout text "When the Polar product configuration is active..." | Yes |
| `app/offers/[slug]/page.tsx` (`/offers/blueprint`) | access path | "Purchases are currently closed." | Yes |
| `app/offers/page.tsx` (`/offers`) | listing | "Operating systems and crews ($67 to $129)". Intro says the Blueprint "exposes all seven delivered operating-desk files". | Partly. Price agrees. "Delivered" reads as if delivery is running. Left unchanged here because it is UI copy that goes through the web gate. |
| `app/delivery/blueprint/page.tsx` | launch state | Closed branch says checkout must be connected before the product is sold and the CTA routes to request-access | Yes |
| MCP `list_products` (`app/api/mcp/[transport]/route.ts`) | status | `purchasable: false`, status "Checkout unavailable", `catalogStatus` is the new catalog string | Yes |
| `data/waitlist-products.json` | stage | One row, the site-wide `agentic-income` waitlist, stage `concept`, `ownerConfirmed` false. No Blueprint row. A note now says so and points to the catalog. | Yes, with the note. The stage belongs to the estate registry row and was not changed. |
| `lib/pack-manifests.ts`, `products/blueprint/previews/MANIFEST.json.preview` | version | Archive `agentic-income-operating-desk-v3`, manifest version 3.0.1, files headed "Blueprint v3.0" | Yes with main. See open item on PR 208. |
| `ops/BLUEPRINT-ACTIVATION-PACKET.md` | status | Now says not flipped, checkout closed, `catalogRefusal` returns `checkout_gated` | Yes. Changed on this branch. It said "Already flipped" before. |
| `ops/POLAR-SETUP.md` section 5.4 | status | Shows the future flip to a "for sale" status as the last activation step | Yes. It describes a future step for Frank. |

## Tests now guarding the closed state

- `tests/polar-checkout.test.mjs`: the Blueprint status equals the new string, price stays 6700, `catalogRefusal` is `checkout_gated`.
- `tests/polar-buy-path.test.mjs`: with credentials plus a live or a sandbox release, the Blueprint stays closed on both paths, POST answers 503 with no URL, GET falls back to `#request-access`, nothing reaches Polar, and readiness does not count it.
- `tests/mcp-availability.test.mjs`: `list_products` reports `purchasable: false` even with a matching release.
- Release machinery tests in the same files simulate a "for sale" status inside the test and restore the real status after each test, so the open path stays covered.

## Open items for Frank (no changes made)

1. Three Polar products are absent from `products/catalog.json`: Agentic Creator OS, Agentic Architecture Field Guide, and Starlight Product Forge Mission. Decide whether each gets a catalog row, and with what status.
2. PR 208 proposes a v4 desk. Main and the page say v3 (manifest 3.0.1). Decide which version ships before the delivery file is built.
3. The delivery zip must be built from main blobs at `44f5bc6` and uploaded to the Polar product by Frank. After a Polar test purchase delivers that file, Frank flips the catalog status to a "for sale" status.
4. `ownerConfirmed` in `data/waitlist-products.json` stays false until Frank confirms list ownership.
5. The `/offers` intro sentence that says "delivered" may need softer wording while checkout is closed.
