import catalogJson from '../products/catalog.json' with { type: 'json' }
import {
  formatCents,
  getFunnelItem,
  getSkillAddons,
  type AssetStatus,
  type FunnelCatalogItem,
  type FunnelRole,
} from './funnel-catalog.ts'

export const DEFAULT_CREATED_AT_ISO = '2026-12-08T00:00:00.000Z'

export type Oto1Decision = 'pending' | 'accepted' | 'declined'
export type DownsellDecision = 'not_shown' | 'pending' | 'accepted' | 'declined'

export type FunnelOrderState = {
  coreId: 'agentic-income-secrets'
  includeOrderBump: boolean
  addonIds: string[]
  oto1Decision: Oto1Decision
  downsellDecision: DownsellDecision
  includeContinuity: boolean
  sprintInterest: boolean
}

export type OrderLineItem = {
  id: string
  name: string
  funnelRole: FunnelRole
  assetStatus: AssetStatus
  unitPriceCents: number
  chargedCents: number
  interval: 'month' | null
  priceLabel: string
  supersededBy: string | null
}

export type OrderSummary = {
  lineItems: OrderLineItem[]
  chargedLineItems: OrderLineItem[]
  supersededItemIds: string[]
  oneTimeSubtotalCents: number
  monthlyRecurringCents: number
  totalDueTodayCents: number
  bundleSavingsCents: number
  formattedTotalDueToday: string
  formattedOneTimeSubtotal: string
  formattedMonthlyRecurring: string
  formattedBundleSavings: string
  unlockedDeliverableIds: string[]
  sprintRequested: boolean
}

export type CatalogGateStatus = 'for_sale' | 'checkout_gated' | 'staged_for_polar_upload'

export type PolarCatalogBinding = {
  itemId: string
  catalogProductId: string | null
  catalogGateStatus: CatalogGateStatus
}

export type CheckoutManifest = {
  providerStatus: 'ready_to_connect'
  supportedProviders: readonly ['polar.sh', 'stripe-managed-payments']
  liveChargesExecuted: false
  polarCatalogBindings: PolarCatalogBinding[]
  orderSummary: OrderSummary
  unlockedDeliverableIds: string[]
  createdAtIso: string
}

type RawCatalogProduct = {
  id: string
  status: string
}

const RAW_CATALOG_PRODUCTS = (catalogJson as { products: RawCatalogProduct[] }).products
const CATALOG_PRODUCTS_BY_ID = new Map<string, RawCatalogProduct>(
  RAW_CATALOG_PRODUCTS.map((product) => [product.id, product]),
)

const VALID_SKILL_ADDON_IDS = new Set<string>(getSkillAddons().map((item) => item.id))

const OTO1_ITEM_ID = 'secrets-operating-suite'
const DOWNSELL_ITEM_ID = 'secrets-builder-essentials'
const ABOS_BUNDLE_ID = 'abos-pack-bundle'
const CLAIMS_GUARD_ID = 'claims-guard-pack'
const ORDER_BUMP_ID = 'secrets-sprint-workbook'
const CONTINUITY_ID = 'private-intel'
const CORE_ID = 'agentic-income-secrets'

function filterValidAddons(addonIds: readonly unknown[] | undefined): string[] {
  if (!Array.isArray(addonIds)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const rawId of addonIds) {
    if (typeof rawId !== 'string') continue
    if (!VALID_SKILL_ADDON_IDS.has(rawId)) continue
    if (seen.has(rawId)) continue
    seen.add(rawId)
    out.push(rawId)
  }
  return out
}

export function normalizeFunnelState(input: Partial<FunnelOrderState> | null | undefined): FunnelOrderState {
  const safe = input && typeof input === 'object' ? input : {}
  const oto1Decision: Oto1Decision =
    safe.oto1Decision === 'accepted' || safe.oto1Decision === 'declined' ? safe.oto1Decision : 'pending'

  let downsellDecision: DownsellDecision
  if (oto1Decision === 'declined') {
    downsellDecision =
      safe.downsellDecision === 'accepted' ||
      safe.downsellDecision === 'declined' ||
      safe.downsellDecision === 'pending'
        ? safe.downsellDecision
        : 'pending'
  } else {
    downsellDecision = 'not_shown'
  }

  return {
    coreId: CORE_ID,
    includeOrderBump: Boolean(safe.includeOrderBump),
    addonIds: filterValidAddons(safe.addonIds),
    oto1Decision,
    downsellDecision,
    includeContinuity: Boolean(safe.includeContinuity),
    sprintInterest: Boolean(safe.sprintInterest),
  }
}

export function createDefaultFunnelState(presetAddons?: readonly string[]): FunnelOrderState {
  return normalizeFunnelState({
    coreId: CORE_ID,
    includeOrderBump: false,
    addonIds: presetAddons ? [...presetAddons] : [],
    oto1Decision: 'pending',
    downsellDecision: 'not_shown',
    includeContinuity: false,
    sprintInterest: false,
  })
}

export function applyOrderBump(state: FunnelOrderState, enabled: boolean): FunnelOrderState {
  return normalizeFunnelState({
    ...state,
    includeOrderBump: Boolean(enabled),
  })
}

export function toggleAddon(state: FunnelOrderState, addonId: string): FunnelOrderState {
  if (!VALID_SKILL_ADDON_IDS.has(addonId)) {
    return normalizeFunnelState(state)
  }
  const current = filterValidAddons(state.addonIds)
  const exists = current.includes(addonId)
  const next = exists ? current.filter((id) => id !== addonId) : [...current, addonId]
  return normalizeFunnelState({
    ...state,
    addonIds: next,
  })
}

export function setAddons(state: FunnelOrderState, addonIds: readonly string[]): FunnelOrderState {
  return normalizeFunnelState({
    ...state,
    addonIds: [...addonIds],
  })
}

export function decideOto1(state: FunnelOrderState, decision: 'accepted' | 'declined'): FunnelOrderState {
  if (decision === 'accepted') {
    return normalizeFunnelState({
      ...state,
      oto1Decision: 'accepted',
      downsellDecision: 'not_shown',
    })
  }
  const nextDownsell: DownsellDecision =
    state.downsellDecision === 'accepted' || state.downsellDecision === 'declined'
      ? state.downsellDecision
      : 'pending'
  return normalizeFunnelState({
    ...state,
    oto1Decision: 'declined',
    downsellDecision: nextDownsell,
  })
}

export function decideDownsell(state: FunnelOrderState, decision: 'accepted' | 'declined'): FunnelOrderState {
  const normalized = normalizeFunnelState(state)
  if (normalized.oto1Decision !== 'declined') {
    return normalizeFunnelState({
      ...normalized,
      downsellDecision: 'not_shown',
    })
  }
  return normalizeFunnelState({
    ...normalized,
    downsellDecision: decision,
  })
}

export function toggleContinuity(state: FunnelOrderState, enabled: boolean): FunnelOrderState {
  return normalizeFunnelState({
    ...state,
    includeContinuity: Boolean(enabled),
  })
}

export function setSprintInterest(state: FunnelOrderState, enabled: boolean): FunnelOrderState {
  return normalizeFunnelState({
    ...state,
    sprintInterest: Boolean(enabled),
  })
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(token: string): string | null {
  const cleaned = token.trim()
  if (!cleaned || cleaned.length > 4096) return null
  if (!/^[A-Za-z0-9_-]+$/.test(cleaned)) return null
  const padded = cleaned.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (cleaned.length % 4)) % 4)
  try {
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

export function encodeFunnelState(state: FunnelOrderState): string {
  const normalized = normalizeFunnelState(state)
  return toBase64Url(JSON.stringify(normalized))
}

export function decodeFunnelState(token: string | null | undefined): FunnelOrderState {
  if (typeof token !== 'string' || !token.trim()) {
    return createDefaultFunnelState()
  }
  const jsonText = fromBase64Url(token)
  if (!jsonText) {
    return createDefaultFunnelState()
  }
  try {
    const parsed = JSON.parse(jsonText) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultFunnelState()
    }
    return normalizeFunnelState(parsed as Partial<FunnelOrderState>)
  } catch {
    return createDefaultFunnelState()
  }
}

function mustCatalogItem(id: string): FunnelCatalogItem {
  const item = getFunnelItem(id)
  if (!item) {
    throw new Error(`Missing required funnel catalog item: ${id}`)
  }
  return item
}

function standaloneIncludedSumCents(includedIds: readonly string[]): number {
  const nestedChildren = new Set<string>()
  for (const id of includedIds) {
    const item = getFunnelItem(id)
    if (!item?.includedItemIds) continue
    for (const childId of item.includedItemIds) {
      nestedChildren.add(childId)
    }
  }
  let total = 0
  for (const id of includedIds) {
    if (nestedChildren.has(id)) continue
    const item = getFunnelItem(id)
    if (item) total += item.priceCents
  }
  return total
}

function makeLineItem(item: FunnelCatalogItem, supersededBy: string | null): OrderLineItem {
  return {
    id: item.id,
    name: item.name,
    funnelRole: item.funnelRole,
    assetStatus: item.assetStatus,
    unitPriceCents: item.priceCents,
    chargedCents: supersededBy ? 0 : item.priceCents,
    interval: item.interval,
    priceLabel: item.priceLabel,
    supersededBy,
  }
}

export function computeOrderSummary(rawState: FunnelOrderState): OrderSummary {
  const state = normalizeFunnelState(rawState)
  const coreItem = mustCatalogItem(CORE_ID)
  const bumpItem = state.includeOrderBump ? mustCatalogItem(ORDER_BUMP_ID) : null
  const addonItems = state.addonIds
    .map((id) => getFunnelItem(id))
    .filter((item): item is FunnelCatalogItem => Boolean(item))
  const oto1Item = state.oto1Decision === 'accepted' ? mustCatalogItem(OTO1_ITEM_ID) : null
  const downsellItem =
    state.oto1Decision === 'declined' && state.downsellDecision === 'accepted'
      ? mustCatalogItem(DOWNSELL_ITEM_ID)
      : null
  const continuityItem = state.includeContinuity ? mustCatalogItem(CONTINUITY_ID) : null

  const supersededByMap = new Map<string, string>()

  if (oto1Item) {
    for (const includedId of oto1Item.includedItemIds ?? []) {
      supersededByMap.set(includedId, oto1Item.id)
    }
  } else if (downsellItem) {
    for (const includedId of downsellItem.includedItemIds ?? []) {
      supersededByMap.set(includedId, downsellItem.id)
    }
  }

  const abosSelectedAsAddon =
    !oto1Item && addonItems.some((item) => item.id === ABOS_BUNDLE_ID)
  const claimsGuardSelectedAsAddon = addonItems.some((item) => item.id === CLAIMS_GUARD_ID)
  if (abosSelectedAsAddon && claimsGuardSelectedAsAddon && !supersededByMap.has(CLAIMS_GUARD_ID)) {
    supersededByMap.set(CLAIMS_GUARD_ID, ABOS_BUNDLE_ID)
  }

  const lineItems: OrderLineItem[] = []
  lineItems.push(makeLineItem(coreItem, supersededByMap.get(coreItem.id) ?? null))
  if (bumpItem) {
    lineItems.push(makeLineItem(bumpItem, supersededByMap.get(bumpItem.id) ?? null))
  }
  for (const addon of addonItems) {
    lineItems.push(makeLineItem(addon, supersededByMap.get(addon.id) ?? null))
  }
  if (oto1Item) {
    lineItems.push(makeLineItem(oto1Item, null))
  }
  if (downsellItem) {
    lineItems.push(makeLineItem(downsellItem, null))
  }
  if (continuityItem) {
    lineItems.push(makeLineItem(continuityItem, null))
  }

  const chargedLineItems = lineItems.filter((item) => item.supersededBy === null && item.chargedCents > 0)
  const supersededItemIds = lineItems.filter((item) => item.supersededBy !== null).map((item) => item.id)

  const oneTimeSubtotalCents = chargedLineItems
    .filter((item) => item.interval === null)
    .reduce((sum, item) => sum + item.chargedCents, 0)

  const monthlyRecurringCents = chargedLineItems
    .filter((item) => item.interval === 'month')
    .reduce((sum, item) => sum + item.chargedCents, 0)

  const totalDueTodayCents = oneTimeSubtotalCents + monthlyRecurringCents

  let bundleSavingsCents = 0
  if (oto1Item) {
    const standaloneSum = standaloneIncludedSumCents(oto1Item.includedItemIds ?? [])
    bundleSavingsCents += Math.max(0, standaloneSum - oto1Item.priceCents)
  } else if (downsellItem) {
    const standaloneSum = standaloneIncludedSumCents(downsellItem.includedItemIds ?? [])
    bundleSavingsCents += Math.max(0, standaloneSum - downsellItem.priceCents)
  }

  if (supersededByMap.get(CLAIMS_GUARD_ID) === ABOS_BUNDLE_ID) {
    bundleSavingsCents += mustCatalogItem(CLAIMS_GUARD_ID).priceCents
  }

  const unlockedSet = new Set<string>()
  const addUnlocked = (id: string) => {
    if (unlockedSet.has(id)) return
    unlockedSet.add(id)
    const catalogItem = getFunnelItem(id)
    if (catalogItem?.includedItemIds) {
      for (const childId of catalogItem.includedItemIds) {
        addUnlocked(childId)
      }
    }
  }
  for (const charged of chargedLineItems) {
    addUnlocked(charged.id)
  }

  return {
    lineItems,
    chargedLineItems,
    supersededItemIds,
    oneTimeSubtotalCents,
    monthlyRecurringCents,
    totalDueTodayCents,
    bundleSavingsCents,
    formattedTotalDueToday: formatCents(totalDueTodayCents),
    formattedOneTimeSubtotal: formatCents(oneTimeSubtotalCents),
    formattedMonthlyRecurring: monthlyRecurringCents > 0 ? formatCents(monthlyRecurringCents, 'month') : '$0',
    formattedBundleSavings: formatCents(bundleSavingsCents),
    unlockedDeliverableIds: [...unlockedSet],
    sprintRequested: state.sprintInterest,
  }
}

function resolveCatalogGateStatus(catalogProductId: string | null): CatalogGateStatus {
  if (!catalogProductId) return 'staged_for_polar_upload'
  const product = CATALOG_PRODUCTS_BY_ID.get(catalogProductId)
  if (!product) return 'staged_for_polar_upload'
  return product.status.trim().toLowerCase().startsWith('for sale') ? 'for_sale' : 'checkout_gated'
}

export function buildCheckoutManifest(
  rawState: FunnelOrderState,
  createdAtIso: string = DEFAULT_CREATED_AT_ISO,
): CheckoutManifest {
  const orderSummary = computeOrderSummary(rawState)
  const bindingIds = new Set<string>([
    ...orderSummary.chargedLineItems.map((item) => item.id),
    ...orderSummary.unlockedDeliverableIds,
  ])

  const polarCatalogBindings: PolarCatalogBinding[] = []
  for (const itemId of bindingIds) {
    const item = getFunnelItem(itemId)
    const catalogProductId = item?.provenance.catalogProductId ?? null
    polarCatalogBindings.push({
      itemId,
      catalogProductId,
      catalogGateStatus: resolveCatalogGateStatus(catalogProductId),
    })
  }

  return {
    providerStatus: 'ready_to_connect',
    supportedProviders: ['polar.sh', 'stripe-managed-payments'],
    liveChargesExecuted: false,
    polarCatalogBindings,
    orderSummary,
    unlockedDeliverableIds: orderSummary.unlockedDeliverableIds,
    createdAtIso,
  }
}
