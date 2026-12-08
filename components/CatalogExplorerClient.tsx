'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  FUNNEL_CATALOG_UPDATED_AT,
  FUNNEL_VALUE_LADDER_TITLE,
  getFunnelCatalog,
  type FunnelCatalogItem,
} from '@/lib/funnel-catalog'

type FilterKey = 'all' | 'existing_built' | 'proposed_new' | 'skill_addon'

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Assets' },
  { key: 'existing_built', label: 'Existing Built' },
  { key: 'proposed_new', label: 'Proposed New' },
  { key: 'skill_addon', label: 'Skill-Package Add-Ons' },
]

const TIER_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'Tier 0 · Free Entry',
  1: 'Tier 1 · Core & Bump',
  2: 'Tier 2 · Skill Packages & Essentials',
  3: 'Tier 3 · Operating Suite & Continuity',
  4: 'Tier 4 · Scoped Implementation',
}

function resolveInitialFilter(param: string | null): FilterKey {
  if (param === 'existing_built' || param === 'proposed_new' || param === 'skill_addon') {
    return param
  }
  return 'all'
}

function getActionLink(item: FunnelCatalogItem): { href: string; label: string; isPrimary: boolean } {
  if (item.funnelRole === 'skill_addon') {
    return {
      href: `/funnel?addons=${encodeURIComponent(item.id)}`,
      label: 'Add to Funnel',
      isPrimary: true,
    }
  }
  if (item.id === 'agentic-income-secrets' || item.funnelRole === 'order_bump') {
    return {
      href: '/funnel',
      label: 'Open in Funnel',
      isPrimary: true,
    }
  }
  if (item.funnelRole === 'oto_upsell' || item.funnelRole === 'oto_downsell' || item.funnelRole === 'continuity') {
    return {
      href: '/funnel/upgrade',
      label: 'Inspect in Upgrade Path',
      isPrimary: false,
    }
  }
  if (item.id === 'starter-kit') {
    return {
      href: '/delivery/starter-kit',
      label: 'Open Free Starter Kit',
      isPrimary: false,
    }
  }
  if (item.provenance.existingOfferSlug) {
    return {
      href: `/offers/${item.provenance.existingOfferSlug}`,
      label: 'Inspect Offer Spec',
      isPrimary: false,
    }
  }
  return {
    href: '/secrets',
    label: 'Read Overview',
    isPrimary: false,
  }
}

export function CatalogExplorerClient() {
  const searchParams = useSearchParams()
  const initialFilter = resolveInitialFilter(searchParams.get('filter'))
  const [selectedFilter, setSelectedFilter] = useState<FilterKey | null>(null)
  const activeFilter = selectedFilter ?? initialFilter

  const allItems = getFunnelCatalog()

  const counts = useMemo(
    () => ({
      all: allItems.length,
      existing_built: allItems.filter((item) => item.assetStatus === 'existing_built').length,
      proposed_new: allItems.filter((item) => item.assetStatus === 'proposed_new').length,
      skill_addon: allItems.filter((item) => item.funnelRole === 'skill_addon').length,
    }),
    [allItems],
  )

  const visibleItems = useMemo(() => {
    if (activeFilter === 'existing_built') {
      return allItems.filter((item) => item.assetStatus === 'existing_built')
    }
    if (activeFilter === 'proposed_new') {
      return allItems.filter((item) => item.assetStatus === 'proposed_new')
    }
    if (activeFilter === 'skill_addon') {
      return allItems.filter((item) => item.funnelRole === 'skill_addon')
    }
    return allItems
  }, [allItems, activeFilter])

  return (
    <div className="py-12 sm:py-16">
      <section className="rounded-3xl border border-border bg-surface/90 p-6 sm:p-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="font-mono text-xs font-semibold text-accent">
              Value Ladder &amp; Asset Provenance · Updated {FUNNEL_CATALOG_UPDATED_AT}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-5xl">
              {FUNNEL_VALUE_LADDER_TITLE}
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              Every asset in the catalog clearly separates <strong className="text-ink">existing workspace-built packages</strong> (with public repository provenance) from <strong className="text-ink">proposed next builds</strong> staged for the Agentic Income Secrets funnel.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/funnel" className="cta min-h-[44px] text-sm">
              Open Funnel Configurator
            </Link>
            <Link href="/secrets" className="cta-secondary min-h-[44px] text-sm">
              Read 6-Stream Playbook
            </Link>
          </div>
        </div>

        {/* Value Ladder Tier Strip */}
        <div className="mt-8 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {([0, 1, 2, 3, 4] as const).map((tier) => {
            const count = allItems.filter((item) => item.valueLadderTier === tier).length
            return (
              <div key={tier} className="rounded-xl border border-border bg-bg/70 p-3.5">
                <div className="font-mono text-[11px] font-semibold text-accent">
                  {TIER_LABELS[tier]}
                </div>
                <div className="mt-1 font-mono text-xs text-muted">{count} catalog entries</div>
              </div>
            )
          })}
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Catalog asset filters"
          className="mt-8 flex flex-wrap gap-2.5 border-t border-border pt-6"
        >
          {FILTER_TABS.map((tab) => {
            const selected = activeFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedFilter(tab.key)}
                className={
                  selected
                    ? 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-accent bg-accent px-4 py-2 text-sm font-semibold text-bg'
                    : 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-bg/75 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent/60'
                }
              >
                <span>{tab.label}</span>
                <span className={selected ? 'font-mono text-xs text-bg/80' : 'font-mono text-xs text-muted'}>
                  {counts[tab.key]}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {visibleItems.map((item) => {
          const isBuilt = item.assetStatus === 'existing_built'
          const action = getActionLink(item)

          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface/85 p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-border bg-bg/75 px-2.5 py-0.5 font-mono text-[11px] text-accent-2">
                      {TIER_LABELS[item.valueLadderTier]}
                    </span>
                    <span
                      className={
                        isBuilt
                          ? 'rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent'
                          : 'rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold'
                      }
                    >
                      {item.statusBadge}
                    </span>
                  </div>
                  <span className="font-mono text-lg font-bold text-gold">{item.priceLabel}</span>
                </div>

                <h2 className="mt-4 text-xl font-semibold text-ink sm:text-2xl">{item.name}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{item.tagline}</p>

                <div className="mt-4 rounded-xl border border-border bg-bg/70 p-3 font-mono text-[11px] text-muted">
                  <div className="text-ink">Provenance: {item.provenance.repo}</div>
                  <div className="truncate">Artifact: {item.provenance.localPath}</div>
                  {item.skillPackage ? (
                    <div className="mt-1 text-accent-2">
                      Skills: {item.skillPackage.skillsIncluded.join(', ')} · Target: {item.skillPackage.installTarget}
                    </div>
                  ) : null}
                </div>

                <ul className="mt-4 space-y-1.5 text-xs leading-5 text-ink/90">
                  {item.deliverables.map((deliverable) => (
                    <li key={deliverable} className="flex gap-2">
                      <span
                        className={
                          isBuilt
                            ? 'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent'
                            : 'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold'
                        }
                      />
                      <span>{deliverable}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 grid gap-2 rounded-xl border border-border/70 bg-bg/50 p-3 text-xs leading-5 text-muted">
                  <div>
                    <strong className="text-ink">Fits: </strong>
                    {item.fitSummary}
                  </div>
                  <div>
                    <strong className="text-ink">Skip if: </strong>
                    {item.skipIf}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border/70 pt-4">
                <Link
                  href={action.href}
                  className={action.isPrimary ? 'cta min-h-[44px] text-sm' : 'cta-secondary min-h-[44px] text-sm'}
                >
                  {action.label}
                </Link>
                {item.provenance.existingOfferSlug && action.href !== `/offers/${item.provenance.existingOfferSlug}` ? (
                  <Link
                    href={`/offers/${item.provenance.existingOfferSlug}`}
                    className="inline-flex min-h-[44px] items-center px-2 font-mono text-xs text-muted hover:text-accent"
                  >
                    Inspect /offers/{item.provenance.existingOfferSlug}
                  </Link>
                ) : null}
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
