import assert from 'node:assert/strict'
import test from 'node:test'

import funnelCatalogJson from '../data/funnel-catalog.json' with { type: 'json' }
import productsCatalogJson from '../products/catalog.json' with { type: 'json' }
import {
  FUNNEL_CATALOG_UPDATED_AT,
  FUNNEL_VALUE_LADDER_TITLE,
  formatCents,
  getFunnelCatalog,
  getFunnelItem,
  getFunnelItemsByRole,
  getFunnelItemsByStatus,
  getSkillAddons,
  getValueLadderTiers,
} from '../lib/funnel-catalog.ts'

const BANNED_PROMISE_PHRASES =
  /(?<!than )guaranteed? (income|earnings|returns|results|revenue)|passive income|autopilot|make \$|earn \$|get rich|effortless|5[\u2013-]20[x\u00d7]|10x|100x|fortune 500|run without you/i

const BANNED_INTERNAL_JARGON =
  /\b(harness|operators?|queue|swarm|internal tier|environment|coordinated|coordination)\b/i

const FORBIDDEN_EXPIRY_KEYS =
  /\b(nextReview|reviewBy|reviewDue|nextCheck|validUntil|expiresOn)\b/

const PRIVATE_OR_LOCAL_PATHS =
  /C:\\Users\\|file:\/\/|github\.com\/frankxai\/agenticincome(?!-skills)|github\.com\/frankxai\/agenticpassiveincome/i

test('funnel catalog exposes metadata, Value Ladder tiers 0-4, and unique item IDs', () => {
  const items = getFunnelCatalog()
  assert.equal(items.length, funnelCatalogJson.items.length)
  assert.equal(items.length, 19)
  assert.match(FUNNEL_CATALOG_UPDATED_AT, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(FUNNEL_VALUE_LADDER_TITLE.length > 10)

  const ids = items.map((item) => item.id)
  assert.equal(new Set(ids).size, ids.length, 'funnel catalog IDs must be unique')

  const tiers = getValueLadderTiers()
  for (const tier of [0, 1, 2, 3, 4]) {
    assert.ok(Array.isArray(tiers[tier]) && tiers[tier].length >= 1, `tier ${tier} must be populated`)
  }

  assert.ok(tiers[0].some((item) => item.id === 'starter-kit' && item.funnelRole === 'lead_magnet'))
  assert.ok(tiers[0].some((item) => item.id === 'agentic-income-skills-core' && item.funnelRole === 'lead_magnet'))
  assert.ok(tiers[1].some((item) => item.id === 'agentic-income-secrets' && item.funnelRole === 'core_offer'))
  assert.ok(tiers[1].some((item) => item.id === 'secrets-sprint-workbook' && item.funnelRole === 'order_bump'))
  assert.ok(tiers[2].some((item) => item.funnelRole === 'skill_addon'))
  assert.ok(tiers[2].some((item) => item.id === 'secrets-builder-essentials' && item.funnelRole === 'oto_downsell'))
  assert.ok(tiers[3].some((item) => item.id === 'secrets-operating-suite' && item.funnelRole === 'oto_upsell'))
  assert.ok(tiers[3].some((item) => item.id === 'private-intel' && item.funnelRole === 'continuity'))
  assert.ok(tiers[4].some((item) => item.id === 'implementation-sprint' && item.funnelRole === 'apex_service'))
})

test('catalog separates existing_built workspace assets from proposed_new builds cleanly', () => {
  const existing = getFunnelItemsByStatus('existing_built')
  const proposed = getFunnelItemsByStatus('proposed_new')
  const all = getFunnelCatalog()

  assert.equal(existing.length + proposed.length, all.length)
  assert.equal(existing.length, 13)
  assert.equal(proposed.length, 6)

  const expectedExistingIds = [
    'starter-kit',
    'agentic-income-skills-core',
    'claims-guard-pack',
    'abos-pack-bundle',
    'pathfinder-skill-addon',
    'web-studio-skill-addon',
    'affiliate-ops-skill-addon',
    'vibe-os-pack',
    'stream-pack-01-affiliate',
    'blueprint',
    'agent-team-pro',
    'private-intel',
    'implementation-sprint',
  ]
  for (const id of expectedExistingIds) {
    const item = getFunnelItem(id)
    assert.ok(item, `missing existing_built item ${id}`)
    assert.equal(item.assetStatus, 'existing_built', id)
  }

  const expectedProposedIds = [
    'agentic-income-secrets',
    'secrets-sprint-workbook',
    'mcp-monetization-skill-pack',
    'funnel-architecture-skill-pack',
    'secrets-operating-suite',
    'secrets-builder-essentials',
  ]
  for (const id of expectedProposedIds) {
    const item = getFunnelItem(id)
    assert.ok(item, `missing proposed_new item ${id}`)
    assert.equal(item.assetStatus, 'proposed_new', id)
    assert.match(item.statusBadge, /proposed/i, id)
  }
})

test('skill_addon entries define complete skillPackage metadata for both existing and proposed packs', () => {
  const addons = getSkillAddons()
  assert.equal(addons.length, 9)

  const existingAddons = addons.filter((item) => item.assetStatus === 'existing_built')
  const proposedAddons = addons.filter((item) => item.assetStatus === 'proposed_new')
  assert.equal(existingAddons.length, 7)
  assert.equal(proposedAddons.length, 2)

  for (const addon of addons) {
    assert.ok(addon.skillPackage, `${addon.id} requires skillPackage metadata`)
    assert.ok(addon.skillPackage.skillsIncluded.length >= 1, `${addon.id} needs skillsIncluded`)
    assert.ok(addon.skillPackage.installTarget.length >= 5, `${addon.id} needs installTarget`)
    assert.ok(addon.skillPackage.artifacts.length >= 2, `${addon.id} needs artifacts`)
    assert.ok(addon.deliverables.length >= 3, `${addon.id} needs deliverables`)
    assert.ok(addon.fitSummary.length >= 15, `${addon.id} needs fitSummary`)
    assert.ok(addon.skipIf.length >= 15, `${addon.id} needs skipIf`)

    if (addon.assetStatus === 'proposed_new') {
      assert.ok(
        typeof addon.skillPackage.roadmapSpec === 'string' && addon.skillPackage.roadmapSpec.length >= 20,
        `${addon.id} (proposed_new) must define skillPackage.roadmapSpec`,
      )
    }
  }
})

test('bundle includedItemIds resolve to existing catalog items and core funnel roles exist', () => {
  assert.equal(getFunnelItemsByRole('order_bump').length, 1)
  assert.equal(getFunnelItemsByRole('oto_upsell').length, 1)
  assert.equal(getFunnelItemsByRole('oto_downsell').length, 1)
  assert.equal(getFunnelItemsByRole('continuity').length, 1)
  assert.equal(getFunnelItemsByRole('apex_service').length, 1)

  for (const item of getFunnelCatalog()) {
    if (!item.includedItemIds) continue
    assert.ok(item.includedItemIds.length >= 1)
    for (const childId of item.includedItemIds) {
      assert.ok(getFunnelItem(childId), `${item.id} references unknown includedItemId "${childId}"`)
    }
  }
})

test('provenance.catalogProductId stays 1:1 with products/catalog.json', () => {
  const productsById = new Map(productsCatalogJson.products.map((product) => [product.id, product]))

  for (const item of getFunnelCatalog()) {
    const catalogId = item.provenance.catalogProductId
    if (catalogId === null) continue
    const rawProduct = productsById.get(catalogId)
    assert.ok(rawProduct, `${item.id} references missing products/catalog.json id "${catalogId}"`)
    assert.equal(item.priceCents, rawProduct.price_cents, `${item.id} priceCents must match products/catalog.json`)
    assert.equal(item.interval, rawProduct.interval, `${item.id} interval must match products/catalog.json`)
  }
})

test('public-safe provenance, zero em-dashes, zero banned claims/jargon, and zero expiry keys', () => {
  const rawJson = JSON.stringify(funnelCatalogJson)

  assert.equal(rawJson.includes('\u2014'), false, 'funnel-catalog.json must contain zero em-dashes')
  assert.doesNotMatch(rawJson, PRIVATE_OR_LOCAL_PATHS, 'must not leak local Windows paths or private repo URLs')
  assert.doesNotMatch(rawJson, BANNED_PROMISE_PHRASES, 'must not contain income promises or hype multiples')
  assert.doesNotMatch(rawJson, BANNED_INTERNAL_JARGON, 'must not leak internal orchestration jargon')
  assert.doesNotMatch(rawJson, FORBIDDEN_EXPIRY_KEYS, 'must not contain forward-looking expiry keys')

  for (const item of getFunnelCatalog()) {
    assert.ok(item.provenance.repo.length > 0, `${item.id} provenance.repo required`)
    assert.ok(item.provenance.localPath.length > 0, `${item.id} provenance.localPath required`)
    assert.ok(!item.provenance.localPath.includes('\\'), `${item.id} localPath must use forward slashes`)
    if (item.priceCents > 0) {
      assert.equal(formatCents(item.priceCents, item.interval), item.priceLabel, `${item.id} priceLabel mismatch`)
    } else {
      assert.ok(item.priceLabel.length > 0, `${item.id} priceLabel required`)
    }
  }

  assert.equal(formatCents(0), '$0')
  assert.equal(formatCents(4700), '$47')
  assert.equal(formatCents(1900, 'month'), '$19/mo')
  assert.equal(formatCents(1250), '$12.50')
})
