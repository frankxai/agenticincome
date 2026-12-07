import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import defaultBlueprintManifest from '../products/blueprint/MANIFEST.json' with { type: 'json' }
import {
  EXTERNAL_CHECKOUT_ENV_KEYS,
  catalogRefusal,
  checkoutRelease,
  findCatalogProduct,
  isPolarConfigured,
} from './polar.ts'

/**
 * Fail-closed Whop Path A adapter & Standard Webhooks verifier.
 * Keeps one canonical checkout rail per SKU and requires CHECKOUT_RELEASE=live
 * plus a purchasable catalog status before admitting any external Whop URL.
 */

export const WHOP_CHECKOUT_ENV_KEYS = EXTERNAL_CHECKOUT_ENV_KEYS

const DEFAULT_REPLAY_TOLERANCE_SECONDS = 300

export type WhopPathReadiness =
  | { ready: true; url: string; envKey: string }
  | { ready: false; reason: string; envKey: string | null }

export function whopPathReady(catalogId: string): WhopPathReadiness {
  const envKey = WHOP_CHECKOUT_ENV_KEYS[catalogId] ?? null
  const product = findCatalogProduct(catalogId)
  if (!product) return { ready: false, reason: 'unknown_product', envKey }

  const refusal = catalogRefusal(product)
  if (refusal) return { ready: false, reason: refusal, envKey }
  if (!envKey) return { ready: false, reason: 'checkout_gated', envKey: null }

  const rawUrl = process.env[envKey]?.trim()
  if (!rawUrl) return { ready: false, reason: 'checkout_unconfigured', envKey }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return { ready: false, reason: 'checkout_unconfigured', envKey }
  }
  if (parsed.protocol !== 'https:') {
    return { ready: false, reason: 'checkout_unconfigured', envKey }
  }
  if (checkoutRelease() !== 'live') {
    return { ready: false, reason: 'checkout_unreleased', envKey }
  }

  return { ready: true, url: parsed.toString(), envKey }
}

/**
 * True when Whop Path A is ready AND Polar is not configured for the same SKU.
 */
export function isWhopCheckoutLive(catalogId: string): boolean {
  if (isPolarConfigured(catalogId)) return false
  return whopPathReady(catalogId).ready
}

export function isPolarHostedUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    return host === 'polar.sh' || host.endsWith('.polar.sh')
  } catch {
    return false
  }
}

export type WhopWebhookVerifyResult =
  | { ok: true; id: string; timestampSeconds: number }
  | { ok: false; reason: 'missing_secret' | 'missing_headers' | 'stale_timestamp' | 'invalid_signature' }

function decodeWebhookSecret(secret: string): Buffer {
  const trimmed = secret.trim()
  const raw = trimmed.startsWith('whsec_') ? trimmed.slice('whsec_'.length) : trimmed
  return Buffer.from(raw, 'base64')
}

export function verifyWhopWebhookSignature(
  rawBody: string,
  headers: { get(name: string): string | null },
  secret = process.env.WHOP_WEBHOOK_SECRET ?? '',
  nowSeconds = Math.floor(Date.now() / 1000),
  toleranceSeconds = DEFAULT_REPLAY_TOLERANCE_SECONDS,
): WhopWebhookVerifyResult {
  if (!secret.trim()) return { ok: false, reason: 'missing_secret' }

  const msgId = headers.get('webhook-id')?.trim() ?? ''
  const tsHeader = headers.get('webhook-timestamp')?.trim() ?? ''
  const sigHeader = headers.get('webhook-signature')?.trim() ?? ''
  if (!msgId || !tsHeader || !sigHeader) return { ok: false, reason: 'missing_headers' }

  const timestampSeconds = Number(tsHeader)
  if (!Number.isFinite(timestampSeconds) || Math.abs(nowSeconds - timestampSeconds) > toleranceSeconds) {
    return { ok: false, reason: 'stale_timestamp' }
  }

  const key = decodeWebhookSecret(secret)
  if (key.byteLength === 0) return { ok: false, reason: 'missing_secret' }

  const signedPayload = `${msgId}.${tsHeader}.${rawBody}`
  const expected = createHmac('sha256', key).update(signedPayload, 'utf8').digest()

  const candidates = sigHeader
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean)

  for (const candidate of candidates) {
    const [version, b64] = candidate.split(',', 2)
    if (version !== 'v1' || !b64) continue
    const provided = Buffer.from(b64, 'base64')
    if (provided.byteLength === expected.byteLength && timingSafeEqual(provided, expected)) {
      return { ok: true, id: msgId, timestampSeconds }
    }
  }

  return { ok: false, reason: 'invalid_signature' }
}

export interface WhopAttribution {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  ref?: string
}

const SAFE_ATTR_RE = /^[a-z0-9._-]{1,64}$/i

export function buildWhopCheckoutHref(
  catalogId: string,
  attribution: WhopAttribution = {},
): string | null {
  const gate = whopPathReady(catalogId)
  if (!gate.ready) return null

  const url = new URL(gate.url)
  const pairs: Array<[string, string | undefined]> = [
    ['utm_source', attribution.utmSource],
    ['utm_medium', attribution.utmMedium],
    ['utm_campaign', attribution.utmCampaign],
    ['ref', attribution.ref],
  ]

  for (const [key, raw] of pairs) {
    const clean = raw?.trim()
    if (clean && SAFE_ATTR_RE.test(clean)) {
      url.searchParams.set(key, clean)
    }
  }

  return url.toString()
}

export interface ManifestFileRecord {
  path: string
  filename: string
  sha256: string
  bytes: number
}

export interface BlueprintManifest {
  productId: string
  archiveName: string
  version: string
  files: ManifestFileRecord[]
}

export interface WhopDeliveryReceipt {
  schema: 'agenticincome.whop_receipt.v1'
  paymentId: string
  productId: string
  buyerHash: string | null
  deliveryPath: '/delivery/blueprint'
  archiveName: string
  packageVersion: string
  fileCount: number
  files: ManifestFileRecord[]
}

export function hashBuyerIdentifier(rawEmail: unknown): string | null {
  if (typeof rawEmail !== 'string') return null
  const normalized = rawEmail.trim().toLowerCase()
  if (!normalized || !normalized.includes('@')) return null
  return `sha256:${createHash('sha256').update(normalized, 'utf8').digest('hex')}`
}

export function loadBlueprintManifest(manifestUrl?: URL): BlueprintManifest {
  const parsed = (
    manifestUrl
      ? JSON.parse(readFileSync(/*turbopackIgnore: true*/ manifestUrl, 'utf8'))
      : defaultBlueprintManifest
  ) as BlueprintManifest
  return {
    productId: parsed.productId,
    archiveName: parsed.archiveName,
    version: parsed.version,
    files: parsed.files.map((file) => ({
      path: file.path,
      filename: file.filename,
      sha256: file.sha256,
      bytes: file.bytes,
    })),
  }
}

export function buildWhopDeliveryReceipt(input: {
  paymentId: string
  productId?: string | null
  buyerEmail?: unknown
  manifest?: BlueprintManifest
}): WhopDeliveryReceipt {
  const manifest = input.manifest ?? loadBlueprintManifest()
  return {
    schema: 'agenticincome.whop_receipt.v1',
    paymentId: input.paymentId.trim() || 'unknown',
    productId: (input.productId ?? '').trim() || manifest.productId,
    buyerHash: hashBuyerIdentifier(input.buyerEmail),
    deliveryPath: '/delivery/blueprint',
    archiveName: manifest.archiveName,
    packageVersion: manifest.version,
    fileCount: manifest.files.length,
    files: manifest.files,
  }
}
