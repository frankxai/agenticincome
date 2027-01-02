# Moving agenticincome.ai to Cloudflare Workers

Written 26 December 2026. Nothing here is live: no deploy, domain, secret or paid setting was touched. `pnpm build` and Vercel work as before.

## Shape and why

Shape B, vinext 1.4.9, with Next.js 16.5.3.

- Shape A (static export) does not fit: `/checkout/success` is rendered on request because it asks Polar about each checkout, and there are 13 route handlers, including the MCP server.
- `vinext check` reported 100%. The first real build still had five articles answering 500, two routes failing on file reads and one page with the wrong styles. All are fixed in the Cloudflare build only, see below.

## Commands

- Build: `pnpm run build:cloudflare`
- Deploy: `npx wrangler@4.177.0 deploy --config dist/server/wrangler.json`
- Local: build, then `npx wrangler@4.177.0 dev --config dist/server/wrangler.json`

## What the Cloudflare build does differently

| File | Reason |
|---|---|
| `cloudflare/worker.ts` | Sets the first `x-forwarded-for` entry from `cf-connecting-ip`, because every rate limit reads it and a visitor could forge it. Adds the `vercel.json` headers. |
| `scripts/build-cloudflare.mjs` | Writes the same headers to `_headers` for build files, which skip the Worker. |
| `wrangler.jsonc`, `VERCEL_ENV: production` | `/atlas` and in-place site reviews are open unless this says `production`. Do not remove it. |
| `cloudflare/stubs/files.ts` | `/api/gates`, `/api/mcp` and `/atlas` read files from the project folder. Workers has none, so the files are in the bundle. |
| `cloudflare/stubs/site-review-run.ts` | Leaves Chromium and Playwright out. The live site never runs them itself. |
| `cloudflare/stubs/vercel-insights.ts` | Leaves out Vercel Web Analytics and Speed Insights. |
| `vite.config.mts` | Connects the above, replaces `redirect: 'error'` (see Proof), passes `mdx-components.tsx` to the articles, and keeps the workbench stylesheets in order. |
| `next.config.mjs`, `CLOUDFLARE_BUILD` | Keeps titles and descriptions in `<head>`. |
| `app/privacy/page.tsx` | Names Cloudflare instead of Vercel analytics in this build. |

Pages are rendered on request, not at build time. Offer and delivery pages decide from the variables whether checkout is open, so a build-time page would show the state of the build machine.

## Proof, run in a container on 26 December 2026

`wrangler dev` against `next start`, both with `VERCEL_ENV=production`:

- 292 requests: every page, public file, redirect and 404, seven methods on each API route, checkout for every product, sign-up bodies good and bad, MCP calls. 269 gave the same answer: status, redirect target, headers, visible text, head tags, links and JSON-LD.
- The 23 others are explained:
  - `/privacy`: intended wording.
  - `/opengraph-image`: same picture, 84 bytes larger file.
  - `/offers/nope`: 404 on both; the title reads "Offer Not Found" instead of "Page Not Found".
  - 7 requests (`//offers`, and POST, PUT, OPTIONS on two pages): same status, one more `content-type` on an empty answer.
  - 3 non-GET requests to `/robots.txt`: 200 instead of 405.
  - 5 non-GET requests to `/api/gates`: no `allow` header, and OPTIONS is 204 instead of 405.
  - 5 non-GET requests to `/api/research/quote-review/brief.json`: 405 or 204 instead of 200.
- The same 292 requests with checkout, sign-up and store variables filled with fake values, in two sets. Set 1 (Polar API, webhook, store): 269 the same. Set 2 (checkout link, sign-up by email): 267 the same; the 2 extra are random request numbers. `/api/checkout?offer=blueprint` redirected to the same checkout link on both. The Worker was not rebuilt between sets, so it follows its variables at run time.
- A completed sale and sign-up, with a stand-in for Polar and the sign-up hook behind both servers: checkout returned the same Polar address, the sent bodies were the same (including the return address), `/checkout/success` showed "checkout complete" with the delivery link, and the hook received the same sign-up. This found a fault that refusals alone did not show: Workers throws on `redirect: 'error'`, so every sign-up would have failed once a hook was set. `vite.config.mts` corrects it, and a hook that redirects still answers 502.
- Layout: 19 computed styles of every element on 48 pages at 375 and 1440 px. 47 are the same. `/privacy` is shorter because of its wording. `/workbench/site-review` first differed because of stylesheet order; that is fixed.
- Live site against the Worker, 150 GET requests: 141 the same. The 9 others: `/privacy`, `/opengraph-image`, `/offers/nope`, a `charset` on `/robots.txt`, 4 trailing-slash redirects where the Worker adds headers, and `/index`, which is the homepage on Vercel and 404 here (also 404 under `next start`).
- `wrangler deploy --dry-run`: 2,870 KiB compressed. Limit 10 MB.
- 373 tests, lint, types, links and `verify:public` pass. `estate-guard`: no high finding. Both builds pass.

Not proven: a real payment at Polar and a stored waitlist entry. The waitlist is closed in `data/waitlist-products.json` whatever the variables say.

Weight, uncompressed, on three pages: JavaScript 5 to 10% more than `next start` (743 KB against 710 KB on the homepage), HTML about 23 KB more, pictures and fonts the same.

## Names to set on the Worker

No values are in the repository. All are optional: when one is missing, the feature says it is closed and stores nothing. The live site reports none of the required ones as set today.

| Name | Read in |
|---|---|
| `POLAR_ACCESS_TOKEN` (secret), `POLAR_SERVER`, `POLAR_SUCCESS_URL`, `CHECKOUT_RELEASE` | `lib/polar.ts` |
| `POLAR_PRODUCT_ID_BLUEPRINT`, `_PRIVATE_INTEL`, `_AGENT_TEAM_PRO`, `_CLAIMS_GUARD_PACK`, `_ABOS_PACK_BUNDLE`, `_VIBE_OS_PACK` | `lib/polar.ts` |
| `AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL`, `AGENTIC_INCOME_PRIVATE_INTEL_CHECKOUT_URL`, `AGENTIC_INCOME_AGENT_TEAM_PRO_CHECKOUT_URL`, `AGENTIC_INCOME_CLAIMS_GUARD_PACK_CHECKOUT_URL`, `AGENTIC_INCOME_ABOS_PACK_BUNDLE_CHECKOUT_URL`, `AGENTIC_INCOME_VIBE_OS_PACK_CHECKOUT_URL` | `lib/offers.ts`, `lib/readiness.ts` |
| `SUBSCRIBE_WEBHOOK_URL` (secret), `ACCESS_REQUEST_EMAIL` | `lib/subscribe-security.ts` |
| `ANALYTICS_WEBHOOK_URL` (secret) | `lib/analytics.ts` |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (secret), or `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (secret) | `lib/demand-capture/store.ts`, `lib/site-review/gate.ts` |
| `RESEND_API_KEY` (secret), `RESEND_AUDIENCE_ID`, `RESEND_AUDIENCE_ID__AGENTIC_INCOME` | `lib/demand-capture/store.ts` |
| `SITE_REVIEW_WORKER_URL`, `SITE_REVIEW_WORKER_KEY` (secret) | `lib/site-review/gate.ts` |

Build variables, because they end up in browser code: `NEXT_PUBLIC_DD_RUM_APPLICATION_ID`, `NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN`, `NEXT_PUBLIC_DD_RUM_SAMPLE_RATE`, `NEXT_PUBLIC_DD_RUM_ENV` (`components/DatadogRum.tsx`; the first two also in `next.config.mjs`).

Never set `SITE_REVIEW_ROLE=worker` here. The project that opens strangers' pages in a browser stays where it is.

Crons: none.

## Only on Vercel today

- `agenticincome.ai` to `https://www.agenticincome.ai/`, 308, a domain setting.
- `go.agenticincome.ai` is a separate Vercel project and is not part of this move.

## Switch-over, each step after Frank's yes

1. Merge, and point the build trigger to `main`.
2. On the zone, add a Worker route for `www.agenticincome.ai/*`. DNS stays as it is.
3. Add one route without a Worker, `www.agenticincome.ai/api/*`. Starting a checkout, webhooks, sign-up and delivery then stay on the current Vercel deployment with its variables. Keep every page, `/checkout/success` included, on the Worker: a page sent from Vercel would ask for its `/_next/static` files on the Worker, which has a different build. That page and the offer pages read the Polar variables, so set those on the Worker before checkout opens, and make a test purchase. On 2 January 2027 the live site reports checkout as not connected.
4. The way back is deleting the two routes.

Checked again on 2 January 2027 after merging `main`: 67 paths compared with `next start`. The remaining differences are the `vercel.json` headers, which `next start` does not send, the privacy wording, timestamps in the sitemap and the encoding of one preview picture.

## Noticed, not fixed

- Rate limits count in the memory of one instance, on Vercel and on Workers alike, so a spread-out burst gets more than 30 requests a minute.
- `/readiness` and `/api/readiness` always list "Vercel Web Analytics and Speed Insights" (`lib/readiness.ts`), which will be wrong on Cloudflare. No other visit counter replaces it.
- The policy header still allows `*.vercel-insights.com`. Harmless.
- The sitemap dates most pages "now" (`app/sitemap.ts`). On Vercel that is the deploy time; here it is the time of the request.
- Vercel answers static files with `access-control-allow-origin: *`. `next start` and the Worker do so only where `next.config.mjs` asks for it. A web page on another site that reads `/.well-known/mcp.json` or `/economics.openapi.json` directly would need a rule.
