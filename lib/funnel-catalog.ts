import funnelCatalogJson from '../data/funnel-catalog.json' with { type: 'json' }

export type AssetStatus = 'existing_built' | 'proposed_new'

export type FunnelRole =
  | 'lead_magnet'
  | 'core_offer'
  | 'order_bump'
  | 'skill_addon'
  | 'oto_upsell'
  | 'oto_downsell'
  | 'continuity'
  | 'apex_service'

export type FunnelCatalogItem = {
  id: string
  name: string
  tagline: string
  priceCents: number
  interval: 'month' | null
  priceLabel: string
  funnelRole: FunnelRole
  valueLadderTier: 0 | 1 | 2 | 3 | 4
  assetStatus: AssetStatus
  statusBadge: string
  provenance: {
    repo: string
    localPath: string
    catalogProductId: string | null
    existingOfferSlug: string | null
  }
  includedItemIds?: string[]
  skillPackage?: {
    skillsIncluded: string[]
    installTarget: string
    artifacts: string[]
    roadmapSpec?: string
  }
  deliverables: string[]
  fitSummary: string
  skipIf: string
}

export type FunnelCatalogDocument = {
  updatedAt: string
  valueLadderTitle: string
  items: FunnelCatalogItem[]
}

const CATALOG_DOC = funnelCatalogJson as FunnelCatalogDocument
const ITEMS: readonly FunnelCatalogItem[] = CATALOG_DOC.items
const ITEMS_BY_ID = new Map<string, FunnelCatalogItem>(ITEMS.map((item) => [item.id, item]))

export const FUNNEL_CATALOG_UPDATED_AT: string = CATALOG_DOC.updatedAt
export const FUNNEL_VALUE_LADDER_TITLE: string = CATALOG_DOC.valueLadderTitle

export function getFunnelCatalog(): readonly FunnelCatalogItem[] {
  return ITEMS
}

export function getFunnelItem(id: string): FunnelCatalogItem | undefined {
  return ITEMS_BY_ID.get(id)
}

export function getFunnelItemsByStatus(status: AssetStatus): readonly FunnelCatalogItem[] {
  return ITEMS.filter((item) => item.assetStatus === status)
}

export function getFunnelItemsByRole(role: FunnelRole): readonly FunnelCatalogItem[] {
  return ITEMS.filter((item) => item.funnelRole === role)
}

export function getSkillAddons(): readonly FunnelCatalogItem[] {
  return ITEMS.filter((item) => item.funnelRole === 'skill_addon')
}

export function getValueLadderTiers(): Record<0 | 1 | 2 | 3 | 4, FunnelCatalogItem[]> {
  const tiers: Record<0 | 1 | 2 | 3 | 4, FunnelCatalogItem[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
  }
  for (const item of ITEMS) {
    tiers[item.valueLadderTier].push(item)
  }
  return tiers
}

export function formatCents(cents: number, interval: 'month' | null = null): string {
  if (cents <= 0) return '$0'
  const wholeDollars = cents % 100 === 0
  const amount = wholeDollars ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`
  return interval === 'month' ? `${amount}/mo` : amount
}
