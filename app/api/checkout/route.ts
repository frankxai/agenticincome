import { NextResponse } from 'next/server'
import { forwardAnalyticsEvent } from '@/lib/analytics'
import { checkoutUrl, getOffer } from '@/lib/offers'
import {
  analyticsClientKey,
  consumeAnalyticsRateLimit,
  hasJsonContentType,
  isSameOriginRequest,
  readBoundedJson,
} from '@/lib/api-security'
import {
  catalogRefusal,
  checkoutReadiness,
  checkoutRelease,
  createCheckoutSession,
  findCatalogProduct,
  hasCheckoutRailConflict,
  isCheckoutLive,
  isPolarConfigured,
} from '@/lib/polar'
import { isPolarHostedUrl, whopPathReady } from '@/lib/whop'
import { appendTrackingParams } from '@/lib/tracking'

/**
 * GET — the static checkout-link path. Reads a per-offer `*_CHECKOUT_URL` env
 * var via lib/offers.ts (catalog-gated) and redirects. When only the Polar API
 * path is live it redirects to the offer page, which renders the buy button;
 * otherwise it falls back to the offer's waitlist (request-access) section.
 *
 * POST — the Polar API path (lib/polar.ts). Creates a real checkout session
 * for a catalog product id. products/catalog.json is the server-side authority
 * on what may be sold and refuses everything today per its `_checkoutGate`.
 */

export async function GET(req: Request) {
  const url = new URL(req.url)
  const slug = url.searchParams.get('offer') ?? ''
  const offer = getOffer(slug)

  if (!offer) {
    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: slug,
      path: url.pathname,
      state: 'unknown_offer',
      ts: new Date().toISOString(),
    })
    return NextResponse.redirect(new URL('/offers', req.url), 302)
  }

  if (offer.checkout.fallback === 'delivery') {
    const target = appendTrackingParams(new URL('/delivery/starter-kit', req.url), url.searchParams)
    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: offer.slug,
      path: url.pathname,
      href: `${target.pathname}${target.search}`,
      state: 'internal_delivery',
      ts: new Date().toISOString(),
    })
    return NextResponse.redirect(target, 302)
  }

  const liveCheckout = checkoutUrl(offer)
  if (liveCheckout) {
    if (isPolarConfigured(offer.slug) && !isPolarHostedUrl(liveCheckout)) {
      const conflictFallback = appendTrackingParams(new URL(`/offers/${offer.slug}`, req.url), url.searchParams)
      conflictFallback.hash = 'request-access'
      await forwardAnalyticsEvent({
        event: 'checkout_fallback_request',
        offer: offer.slug,
        path: url.pathname,
        href: `${conflictFallback.pathname}${conflictFallback.search}${conflictFallback.hash}`,
        state: 'checkout_rail_conflict',
        ts: new Date().toISOString(),
      })
      return NextResponse.redirect(conflictFallback, 302)
    }

    const target = appendTrackingParams(new URL(liveCheckout), url.searchParams)
    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: offer.slug,
      path: url.pathname,
      state: 'provider_checkout',
      ts: new Date().toISOString(),
    })
    return NextResponse.redirect(target, 302)
  }

  // Polar API path live (without dual-rail conflict): the offer page carries
  // the real buy button, so send the buyer there instead of to the waitlist.
  if (isCheckoutLive(offer.slug) && !hasCheckoutRailConflict(offer.slug)) {
    const target = appendTrackingParams(new URL(`/offers/${offer.slug}`, req.url), url.searchParams)
    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: offer.slug,
      path: url.pathname,
      href: `${target.pathname}${target.search}`,
      state: 'provider_session_available',
      ts: new Date().toISOString(),
    })
    return NextResponse.redirect(target, 302)
  }

  const fallback = appendTrackingParams(new URL(`/offers/${offer.slug}`, req.url), url.searchParams)
  fallback.hash = 'request-access'

  await forwardAnalyticsEvent({
    event: 'checkout_fallback_request',
    offer: offer.slug,
    path: url.pathname,
    href: `${fallback.pathname}${fallback.search}${fallback.hash}`,
    state: 'checkout_url_missing',
    ts: new Date().toISOString(),
  })
  return NextResponse.redirect(fallback, 302)
}

/**
 * Create a checkout session (Polar Path B) or resolve an external Whop Path A
 * checkout URL for a catalog product under strict single-rail mutual exclusion.
 *
 * Every refusal carries a machine-readable `reason` (plus `missingEnv` names
 * only and `railStatus` diagnostics on 503) so the buy button and ops checks
 * see the exact state instead of guessing:
 *   404 unknown_product          — no such id in products/catalog.json
 *   400 free_product             — priced at zero; delivered on-site, not sold
 *   503 checkout_gated           — catalog status is not a purchasable state
 *   503 checkout_rail_conflict   — both Polar and Whop Path A are configured
 *   503 checkout_unconfigured    — catalog permits it, neither rail configured
 *   503 checkout_unreleased      — configured, but CHECKOUT_RELEASE does not
 *                                  approve the active rail/server
 *   502 checkout_upstream_failed — Polar refused or answered unusably
 *
 * No path returns a fabricated session, price, or availability.
 */
export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ ok: false, reason: 'origin_not_allowed' }, { status: 403 })
  }
  if (!hasJsonContentType(req)) {
    return NextResponse.json({ ok: false, reason: 'unsupported_media_type' }, { status: 415 })
  }

  const clientKey = analyticsClientKey(req)
  if (!clientKey) {
    return NextResponse.json({ ok: false, reason: 'client_unidentified' }, { status: 403 })
  }
  const rateLimit = consumeAnalyticsRateLimit(`checkout:${clientKey}`)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, reason: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    )
  }

  const body = await readBoundedJson(req)
  if (!body.ok) {
    return NextResponse.json(
      { ok: false, reason: body.error },
      { status: body.error === 'payload_too_large' ? 413 : 400 },
    )
  }

  const payload = (typeof body.value === 'object' && body.value !== null ? body.value : {}) as Record<
    string,
    unknown
  >
  const productId = typeof payload.productId === 'string' ? payload.productId.trim() : ''
  const product = productId ? findCatalogProduct(productId) : undefined

  if (!product) {
    await forwardAnalyticsEvent({
      event: 'checkout_fallback_request',
      offer: productId,
      state: 'unknown_product',
      ts: new Date().toISOString(),
    })
    return NextResponse.json({ ok: false, reason: 'unknown_product' }, { status: 404 })
  }

  const catalogBlock = catalogRefusal(product)
  const release = checkoutRelease()
  const polarConfigured = isPolarConfigured(product.id)
  const polarLive = polarConfigured && release !== 'closed'
  const whop = whopPathReady(product.id)
  const railConflict = !catalogBlock && polarConfigured && whop.ready

  const railStatus = {
    polar: catalogBlock
      ? 'gated'
      : polarLive
        ? 'configured'
        : polarConfigured
          ? 'unreleased'
          : 'unconfigured',
    whop: catalogBlock
      ? 'gated'
      : whop.ready
        ? 'configured'
        : whop.reason === 'checkout_unreleased'
          ? 'unreleased'
          : 'unconfigured',
    activeRail: railConflict
      ? 'conflict'
      : polarLive
        ? 'polar'
        : whop.ready
          ? 'whop'
          : 'none',
    release,
  } as const

  if (catalogBlock) {
    await forwardAnalyticsEvent({
      event: 'checkout_fallback_request',
      offer: product.id,
      state: catalogBlock,
      ts: new Date().toISOString(),
    })
    if (catalogBlock === 'free_product') {
      return NextResponse.json(
        { ok: false, reason: catalogBlock, productId: product.id, status: product.status },
        { status: 400 },
      )
    }
    return NextResponse.json(
      {
        ok: false,
        reason: catalogBlock,
        productId: product.id,
        status: product.status,
        missingEnv: [],
        railStatus,
      },
      { status: 503 },
    )
  }

  if (railConflict) {
    await forwardAnalyticsEvent({
      event: 'checkout_fallback_request',
      offer: product.id,
      state: 'checkout_rail_conflict',
      ts: new Date().toISOString(),
    })
    return NextResponse.json(
      {
        ok: false,
        reason: 'checkout_rail_conflict',
        productId: product.id,
        status: product.status,
        missingEnv: [],
        railStatus,
      },
      { status: 503 },
    )
  }

  if (polarLive) {
    const url = await createCheckoutSession(product.id)
    if (!url) {
      await forwardAnalyticsEvent({
        event: 'checkout_fallback_request',
        offer: product.id,
        state: 'checkout_upstream_failed',
        ts: new Date().toISOString(),
      })
      return NextResponse.json(
        { ok: false, reason: 'checkout_upstream_failed', productId: product.id },
        { status: 502 },
      )
    }

    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: product.id,
      state: 'provider_checkout',
      ts: new Date().toISOString(),
    })
    return NextResponse.json(
      { ok: true, productId: product.id, url },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  if (whop.ready) {
    await forwardAnalyticsEvent({
      event: 'checkout_redirect',
      offer: product.id,
      state: 'provider_checkout',
      ts: new Date().toISOString(),
    })
    return NextResponse.json(
      { ok: true, provider: 'whop', productId: product.id, url: whop.url },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  const polarReadiness = checkoutReadiness(product.id)
  const reason =
    (polarConfigured && release === 'closed') || whop.reason === 'checkout_unreleased'
      ? 'checkout_unreleased'
      : 'checkout_unconfigured'

  const missingEnv =
    polarConfigured && release === 'closed'
      ? ['CHECKOUT_RELEASE']
      : whop.reason === 'checkout_unreleased'
        ? Array.from(new Set(['CHECKOUT_RELEASE', ...polarReadiness.missingEnv]))
        : Array.from(new Set([...polarReadiness.missingEnv, ...(whop.envKey ? [whop.envKey] : [])]))

  await forwardAnalyticsEvent({
    event: 'checkout_fallback_request',
    offer: product.id,
    state: reason,
    ts: new Date().toISOString(),
  })
  return NextResponse.json(
    {
      ok: false,
      reason,
      productId: product.id,
      status: product.status,
      missingEnv,
      railStatus,
    },
    { status: 503 },
  )
}
