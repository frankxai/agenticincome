/**
 * single-rail-checkout.ts: Drop-in fail-closed single-rail checkout resolver.
 *
 * Prevents the most common digital-product commerce bug: configuring two
 * payment providers (e.g., Polar API AND an external Whop checkout URL) for
 * the same SKU, splitting order ledgers and confusing refund/receipt paths.
 *
 * Refuses (fail-closed) when:
 *   1. Catalog product status does not start with "for sale"
 *   2. Product is free (price_cents <= 0)
 *   3. CHECKOUT_RELEASE does not match the active server mode
 *   4. Both Polar Path B and an external Path A link are active simultaneously
 *   5. Neither rail has valid credentials/URL configured
 */

export type ReleaseMode = 'closed' | 'sandbox' | 'live'

export interface ProductRecord {
  id: string
  price_cents: number
  status: string
}

export interface RailResolution {
  ok: boolean
  rail: 'polar-api' | 'external-link' | 'none'
  reason:
    | 'ok'
    | 'checkout_gated'
    | 'free_product'
    | 'checkout_unreleased'
    | 'dual_rail_conflict'
    | 'checkout_unconfigured'
    | 'invalid_external_url'
  checkoutUrl?: string
}

export function resolveSingleRail(
  product: ProductRecord,
  env: Record<string, string | undefined>,
  options: { polarProductEnvKey: string; externalUrlEnvKey: string },
): RailResolution {
  if (product.price_cents <= 0) {
    return { ok: false, rail: 'none', reason: 'free_product' }
  }
  if (!product.status.trim().toLowerCase().startsWith('for sale')) {
    return { ok: false, rail: 'none', reason: 'checkout_gated' }
  }

  const release = (env.CHECKOUT_RELEASE ?? 'closed').trim().toLowerCase() as ReleaseMode
  if (release !== 'sandbox' && release !== 'live') {
    return { ok: false, rail: 'none', reason: 'checkout_unreleased' }
  }

  const hasPolar = Boolean(
    env.POLAR_ACCESS_TOKEN?.trim() &&
      env[options.polarProductEnvKey]?.trim() &&
      env.POLAR_SUCCESS_URL?.trim().startsWith('https://'),
  )
  const rawExternal = env[options.externalUrlEnvKey]?.trim()
  const hasExternal = Boolean(rawExternal)

  if (hasPolar && hasExternal) {
    return { ok: false, rail: 'none', reason: 'dual_rail_conflict' }
  }

  if (hasExternal && rawExternal) {
    if (release !== 'live') {
      return { ok: false, rail: 'none', reason: 'checkout_unreleased' }
    }
    try {
      const parsed = new URL(rawExternal)
      if (parsed.protocol !== 'https:') {
        return { ok: false, rail: 'none', reason: 'invalid_external_url' }
      }
      return { ok: true, rail: 'external-link', reason: 'ok', checkoutUrl: parsed.toString() }
    } catch {
      return { ok: false, rail: 'none', reason: 'invalid_external_url' }
    }
  }

  if (hasPolar) {
    const server = env.POLAR_SERVER?.trim().toLowerCase() === 'sandbox' ? 'sandbox' : 'live'
    if (server !== release) {
      return { ok: false, rail: 'none', reason: 'checkout_unreleased' }
    }
    return { ok: true, rail: 'polar-api', reason: 'ok' }
  }

  return { ok: false, rail: 'none', reason: 'checkout_unconfigured' }
}
