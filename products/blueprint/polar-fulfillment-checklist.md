# Polar self-serve fulfillment and fail-closed checkout checklist (reusable template)

> **Part of the Agentic Income Operating Desk Blueprint v3.0 · Personal commercial license.**

Selling digital packs across borders introduces immediate VAT, GST, and sales-tax compliance obligations. Using a **Merchant of Record (MoR)** makes the platform the legal seller of record so tax calculation, collection, invoicing, and remittance happen automatically at checkout.

This checklist walks through configuring **Polar.sh** as your primary MoR, wiring a **3-gate fail-closed checkout client**, rehearsing everything in **sandbox first**, and only then running a **live purchase and refund rehearsal** before announcing availability.

**How to read the placeholders.** This file is a template. Every bracketed value is yours to replace:

| Placeholder | What it is |
|---|---|
| `[YOUR-PRODUCT-ID]` | The catalog `id` of the product, and usually its offer route slug, for example `claims-audit-kit` |
| `[YOUR-ENV-KEY]` | The server-side environment variable holding that product's Polar product ID, for example `POLAR_PRODUCT_ID_CLAIMS_AUDIT_KIT` |
| `[YOUR-DELIVERY-PATH]` | The post-purchase route, for example `/delivery/claims-audit-kit` |
| `[YOUR-DOMAIN]` | Your production host, for example `https://yourdomain.com` |
| `[YOUR-CATALOG-FILE]` | The JSON file that holds your product records |
| `[YOUR-RUNBOOK-PATH]` | Where you keep your own rehearsal receipts |

Section 6 works one real product through the whole checklist, clearly marked, so you can see what a filled-in version looks like. Everything outside Section 6 is the template.

---

## 1. Merchant-of-record comparison (snapshot, as of September 2026)

*Source note: Platform fee schedules below were read against official pricing documentation on September 28, 2026 (`polar.sh/docs/merchant-of-record/fees`, `support.stripe.com/questions/managed-payments-pricing`, `paddle.com/pricing`, `gumroad.com/pricing`, `docs.whop.com/fees`). This is a dated snapshot, not a live quote. Re-check the live fee table when creating your organization.*

| Platform | Headline fee (as of Sept 2026) | True MoR (EU VAT & US sales tax)? | Best technical fit | Key operational caveat |
|---|---|---|---|---|
| **Polar.sh** | `5% + $0.50/txn` on Starter (orgs created on/after May 27, 2026); `+1.5%` non-US cards; `$15` dispute fee; lower rates on paid Pro/Growth tiers | **Yes** | Developer-first digital packs, file downloads, license keys, GitHub repo access, and a clean REST checkouts API | Exercise the REST checkouts API (`POST /v1/checkouts/`) in sandbox before flipping catalog status |
| **Stripe Managed Payments** | `3.5%` per transaction **on top of** standard Stripe card processing fees | **Yes** | Existing Stripe-native SaaS businesses migrating from Lemon Squeezy | Invite/rollout gating across jurisdictions as of 2026; higher combined effective rate than raw Stripe |
| **Paddle** | `5% + $0.50/txn` standard | **Yes** | Established B2B SaaS subscriptions | Manual domain and product approval review adds friction for one-off Markdown/code packs |
| **Gumroad** | `10% + $0.50/txn` + payment processing (`~2.9% + $0.30`); `30%` via Discover | **Yes** | Zero-code audience storefronts | Highest take rate (`~13% to 19%` effective on direct links) |
| **Whop** | `2.7% + $0.30` base + opt-in tax/MoR (`+2%`), billing (`+0.5%`), international (`+1.5%`) | **Yes, when tax add-on enabled** | Paid communities paired with downloadable templates | Tax remittance is an opt-in toggle via Numeral; verify it is active before first EU sale |

---

## 2. Three-gate fail-closed checkout architecture

Never let a missing environment variable, a merge conflict, or a half-assembled product open a live payment button. Enforce **three independent server-side gates** that must all evaluate true before a checkout session can exist:

1. **Gate 1 · Catalog status prefix (`[YOUR-CATALOG-FILE]`):** The product's `status` string must begin with `"for sale"` (case-insensitive). Every other string (`"checkout gated: ..."`, `"draft"`, `"free..."`) refuses checkout with `checkout_gated` or `free_product`. The handler reads this record from the catalog on the server by `id`; a caller sends only the id and never supplies `status` or `price_cents`.
2. **Gate 2 · Explicit SKU-to-env allowlist (`PRODUCT_ENV_MAP`):** Each paid catalog `id` maps explicitly to its own environment variable (`[YOUR-PRODUCT-ID]` maps to `[YOUR-ENV-KEY]`). Unmapped IDs fail closed rather than falling back to a default SKU.
3. **Gate 3 · Runtime credentials and a valid session:** Both `POLAR_ACCESS_TOKEN` (server-only, never `NEXT_PUBLIC_`) and that SKU's `[YOUR-ENV-KEY]` must be non-empty, and the upstream Polar response must return a valid `https:` checkout URL within the request timeout.

**The release switch sits in front of all three.** `CHECKOUT_RELEASE` must name the Polar server in use: `sandbox` while `POLAR_SERVER=sandbox`, `live` against production. Unset, misspelled, or mismatched means closed, whatever else is configured. The reference code below enforces it before any gate is read, and Section 4 gives the order to open it in.

### Reference server check (TypeScript)

```typescript
import catalog from '[YOUR-CATALOG-FILE]'

const PURCHASABLE_PREFIX = 'for sale'

// One entry per paid product. Unmapped ids fail closed.
const PRODUCT_ENV_MAP: Record<string, string> = {
  '[YOUR-PRODUCT-ID]': '[YOUR-ENV-KEY]',
}

type CatalogProduct = { id: string; price_cents: number; status: string; delivery: { path: string } }

// The only source of price and status. Nothing a caller sends can change this record.
export function findCatalogProduct(productId: unknown): CatalogProduct | undefined {
  if (typeof productId !== 'string') return undefined
  return (catalog.products as CatalogProduct[]).find((item) => item.id === productId.trim())
}

function polarServer(): 'sandbox' | 'production' {
  return process.env.POLAR_SERVER?.trim().toLowerCase() === 'sandbox' ? 'sandbox' : 'production'
}

// Closed unless CHECKOUT_RELEASE names the Polar server in use.
export function checkoutRelease(): 'closed' | 'sandbox' | 'live' {
  const release = process.env.CHECKOUT_RELEASE?.trim().toLowerCase()
  if (release === 'sandbox' && polarServer() === 'sandbox') return 'sandbox'
  if (release === 'live' && polarServer() === 'production') return 'live'
  return 'closed'
}

export function canCreateCheckout(product: CatalogProduct): boolean {
  if (checkoutRelease() === 'closed') return false
  if (product.price_cents <= 0) return false
  if (!product.status.trim().toLowerCase().startsWith(PURCHASABLE_PREFIX)) return false
  const envKey = PRODUCT_ENV_MAP[product.id]
  if (!envKey) return false
  return Boolean(process.env.POLAR_ACCESS_TOKEN?.trim() && process.env[envKey]?.trim())
}
```

`canCreateCheckout` is the cheap precheck: it never contacts Polar, so it cannot prove Gate 3. Your route handler does that. The handler accepts a product id and nothing else from the caller, reads the record from the catalog on the server, and returns the typed reasons the rehearsal below asserts:

```typescript
// POST /api/checkout   body: { "productId": "[YOUR-PRODUCT-ID]" }
const POLAR_API_BASE =
  polarServer() === 'sandbox' ? 'https://sandbox-api.polar.sh' : 'https://api.polar.sh'

export async function POST(request: Request) {
  let productId: unknown
  try {
    productId = (await request.json())?.productId
  } catch {
    return Response.json({ reason: 'invalid_request' }, { status: 400 })
  }

  const product = findCatalogProduct(productId)
  if (!product) return Response.json({ reason: 'unknown_product' }, { status: 404 })
  if (product.price_cents <= 0) return Response.json({ reason: 'free_product' }, { status: 400 })
  if (!canCreateCheckout(product)) return Response.json({ reason: 'checkout_gated' }, { status: 503 })

  const envKey = PRODUCT_ENV_MAP[product.id]
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${POLAR_API_BASE}/v1/checkouts/`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.POLAR_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Polar takes a list of product id strings, not objects.
        products: [process.env[envKey]],
        // The post-purchase route is the catalog record's own delivery path, the one check 07 tests.
        success_url: `${process.env.POLAR_SUCCESS_URL}${product.delivery.path}`,
      }),
    })
    if (!upstream.ok) return Response.json({ reason: 'checkout_gated' }, { status: 503 })
    const session = await upstream.json()
    if (!/^https:/.test(session?.url ?? '')) return Response.json({ reason: 'checkout_gated' }, { status: 503 })
    return Response.json({ url: session.url })
  } catch {
    return Response.json({ reason: 'checkout_gated' }, { status: 503 })
  } finally {
    clearTimeout(timer)
  }
}
```

`POLAR_API_BASE` is `https://api.polar.sh` in live mode and `https://sandbox-api.polar.sh` in sandbox mode (see Section 4). Timeout, non-200, a non-`https:` URL, and a thrown error all land on the same closed branch.

**One honest limit of Gate 1:** the prefix test is permissive by one word, so a status beginning `for sale soon` would pass it. That is the rule the live store uses, and the fix is authoring discipline rather than a stricter runtime: only ever write one of the three statuses in `offer-and-waitlist-ladder.md` (`draft`, `checkout gated: <reason>`, `for sale: <note>`), and review the catalog diff for anything else.

### Graceful buyer fallback rule

When `canCreateCheckout` returns `false`, or if the Polar API times out or returns non-200, the offer page renders `"Reserve access"` / `"Request access"` and scrolls cleanly to `#request-access`. The buyer never hits a dead `500` page or a broken payment link. `#request-access` is the only fallback route; there is no second one.

---

## 3. Polar.sh dashboard setup sequence

Complete these steps in the Polar dashboard before touching production environment variables:

- [ ] **Step 1 · Organization & KYC:** Create your Polar organization, link your payout bank account (IBAN / ACH via Stripe Connect), and verify legal seller display details.
- [ ] **Step 2 · Build & checksum archive:** Generate `MANIFEST.json` for your delivered files, verify every SHA-256 hash locally, and build a versioned `.zip` archive alongside individual files for mobile readers. This package's own manifest is the schema to copy.
- [ ] **Step 3 · Create Polar product:** Copy `name`, `description` (claims-audited, zero hype), and the exact price from your catalog record (`[YOUR-CATALOG-FILE]`). In this package, the price, currency, and refund fields are in `MANIFEST.json`.
- [ ] **Step 4 · Attach File Downloads benefit:** Upload the `.zip` archive plus the individual `.md`, `.csv`, and `.json` files listed in your `MANIFEST.json` `files` array.
- [ ] **Step 5 · Attach License Keys benefit:** Enable perpetual license keys (`expires: never`) so buyers have cryptographic proof of purchase for future updates.
- [ ] **Step 6 · Configure success redirect:** Set `POLAR_SUCCESS_URL` to `[YOUR-DOMAIN]` so the server constructs `[YOUR-DOMAIN][YOUR-DELIVERY-PATH]` per product.
- [ ] **Step 7 · Set server environment variables:** Add `POLAR_ACCESS_TOKEN`, `[YOUR-ENV-KEY]`, and `POLAR_SUCCESS_URL` to the server-side environment only, then redeploy.

---

## 4. Sandbox pass first, real money second

Do not open a card until the sandbox pass is green. Polar separates the two environments with two switches, and this is the same convention the reference runbook uses:

| Variable | Value for rehearsal | Effect |
|---|---|---|
| `POLAR_SERVER` | `sandbox` | Routes API calls to `https://sandbox-api.polar.sh` with a sandbox token |
| `CHECKOUT_RELEASE` | `sandbox` | Opens checkout only while `POLAR_SERVER=sandbox`. Unset means closed, whatever else is configured |
| `CHECKOUT_RELEASE` | `live` | Opens checkout against production Polar. Set this only after the sandbox pass and the live checks below both pass |

Sandbox steps, in this order:

1. Create a Polar **sandbox** organization and a sandbox product, and issue a sandbox access token.
2. Set `POLAR_SERVER=sandbox`, `CHECKOUT_RELEASE=sandbox`, and the sandbox `[YOUR-ENV-KEY]`.
3. Run checks **01 to 05, 07, 08, 09, 11, and 12** from Section 5 against the sandbox deployment.
4. Confirm the redirect lands on `[YOUR-DELIVERY-PATH]` and that the files and license key arrive.
5. Only then set `POLAR_SERVER=live`, `CHECKOUT_RELEASE=live`, the live token, and the production product ID in `[YOUR-ENV-KEY]` (the sandbox product ID does not exist on the live API), and run the whole list, including 06 and 10.

What sandbox cannot prove: a real tax invoice, a real card authorisation, a real refund timeline, and the real dispute fee. Checks **06** and **10** therefore require live money, and they are the only two that do. Budget for them: a `$15` dispute fee applies if a payment is ever disputed, and a live test purchase plus refund still moves real money through your own account.

---

## 5. Test-purchase and refund rehearsal

> **Human money gate:** Only the business owner executes live card tests, pricing changes, or refund actions. Checks marked **live** cost real money and run last.

- [ ] **01 · Gated SKU refusal (sandbox):** `POST /api/checkout` with an unreleased SKU ID returns `503` (`reason: "checkout_gated"`).
- [ ] **02 · Free SKU refusal (sandbox):** `POST /api/checkout` with the free SKU returns `400` (`reason: "free_product"`).
- [ ] **03 · Offer CTA switch (sandbox):** `/offers/[YOUR-PRODUCT-ID]` renders the live buy label while keeping the `#request-access` anchor available below it.
- [ ] **04 · Attribution passthrough (sandbox):** Visiting `/offers/[YOUR-PRODUCT-ID]?utm_source=rehearsal&ref=desk` preserves attribution parameters or logs `checkout_click` / `checkout_redirect` cleanly without leaking personal data.
- [ ] **05 · Hosted Polar session (sandbox):** Clicking buy navigates over `https:` to the Polar sandbox host showing the exact price and the expected tax calculation.
- [ ] **06 · EU VAT / tax invoice verification (live):** Complete a real purchase and verify the receipt PDF names Polar.sh as merchant of record with compliant VAT treatment.
- [ ] **07 · Delivery redirect (sandbox):** Post-purchase redirect lands `200 OK` on `[YOUR-DELIVERY-PATH]` with `noindex, nofollow` robots metadata.
- [ ] **08 · File download & SHA-256 check (sandbox):** Download every attached file from the buyer portal and run the `00-README.md` verification snippet against `MANIFEST.json` (`0` mismatches).
- [ ] **09 · License key issuance (sandbox):** Confirm a valid, non-expiring license key appears in the buyer receipt.
- [ ] **10 · 30-day refund execution (live):** Issue a full refund on the test order from the Polar dashboard, confirm the buyer refund email arrives, then confirm the license key is revoked and the download link returns `403` afterwards. A refund that leaves paid access live is a failed check.
- [ ] **11 · Emergency rollback drill (sandbox):** Verify you can close checkout in under two minutes either by unsetting `[YOUR-ENV-KEY]` or by unsetting `CHECKOUT_RELEASE`, returning the UI cleanly to `#request-access`. In the sandbox drill the switch must be unset, because `sandbox` is the open value there; on production, setting it back to `sandbox` also closes checkout.
- [ ] **12 · Receipt logged:** Record the rehearsal date, deployment ID, order ID, and pass status in your own runbook (`[YOUR-RUNBOOK-PATH]`), and in the Polar dashboard note.

---

## 6. Worked example: the product this checklist ships inside

Everything above is the template. This section is the one worked example, filled in for the Blueprint you are reading. Use it to check that you understand each placeholder; do not copy its values into your own product.

| Placeholder | Blueprint value |
|---|---|
| `[YOUR-PRODUCT-ID]` | `blueprint` |
| `[YOUR-ENV-KEY]` | `POLAR_PRODUCT_ID_BLUEPRINT` |
| `[YOUR-DELIVERY-PATH]` | `/delivery/blueprint` |
| `[YOUR-DOMAIN]` | `https://www.agenticincome.ai` |
| `[YOUR-CATALOG-FILE]` | the live store's catalog; this package ships `MANIFEST.json` with the same price, currency, and refund fields |
| `[YOUR-RUNBOOK-PATH]` | the seller's own operations notes, which are not part of this package |

Applied to the template's own numbers: price `6700` cents (`$67.00`, one-time), archive `agentic-income-operating-desk-v3.0.1.zip`, seven delivered files, 30-day no-questions refund through Polar. The rehearsal in Section 5 was written against this product first, which is why the checks name `blueprint`-shaped routes; substitute your own values as you copy them.
