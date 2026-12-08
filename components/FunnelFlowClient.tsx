'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  formatCents,
  getFunnelItem,
  getSkillAddons,
  type FunnelCatalogItem,
} from '@/lib/funnel-catalog'
import {
  applyOrderBump,
  computeOrderSummary,
  createDefaultFunnelState,
  decodeFunnelState,
  encodeFunnelState,
  toggleAddon,
  type FunnelOrderState,
} from '@/lib/checkout-adapter'
import { SECRETS_PLAYBOOK } from '@/lib/secrets-playbook'
import { trackClientEvent } from '@/lib/client-analytics'

const STORAGE_KEY = 'agenticincome_funnel_order_v1'
const STORAGE_EVENT = 'agenticincome-funnel-storage'

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(STORAGE_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(STORAGE_EVENT, callback)
  }
}

function getStorageSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function getServerSnapshot(): string | null {
  return null
}

function persistOrderToken(token: string) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, token)
    window.dispatchEvent(new Event(STORAGE_EVENT))
  } catch {
    // Ignore storage unavailability in restricted browser contexts.
  }
}

function StatusBadge({ item }: { item: FunnelCatalogItem }) {
  const isBuilt = item.assetStatus === 'existing_built'
  return (
    <span
      className={
        isBuilt
          ? 'inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent'
          : 'inline-flex items-center rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold'
      }
    >
      {item.statusBadge}
    </span>
  )
}

export function FunnelFlowClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [overrideState, setOverrideState] = useState<FunnelOrderState | null>(null)
  const trackedOfferView = useRef(false)

  const orderParam = searchParams.get('order')
  const addonsParamRaw = searchParams.getAll('addons').join(',')

  const baseState = useMemo(() => {
    if (orderParam) {
      return decodeFunnelState(orderParam)
    }
    const presetAddons = addonsParamRaw
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
    if (presetAddons.length > 0) {
      return createDefaultFunnelState(presetAddons)
    }
    if (storageToken) {
      return decodeFunnelState(storageToken)
    }
    return createDefaultFunnelState()
  }, [orderParam, addonsParamRaw, storageToken])

  const state = overrideState ?? baseState
  const summary = useMemo(() => computeOrderSummary(state), [state])

  const coreItem = getFunnelItem('agentic-income-secrets')
  const bumpItem = getFunnelItem('secrets-sprint-workbook')
  const skillAddons = getSkillAddons()
  const existingAddons = skillAddons.filter((item) => item.assetStatus === 'existing_built')
  const proposedAddons = skillAddons.filter((item) => item.assetStatus === 'proposed_new')

  useEffect(() => {
    if (trackedOfferView.current) return
    trackedOfferView.current = true
    trackClientEvent('offer_view', {
      offer: 'agentic-income-secrets',
      source: 'funnel-step-1',
    })
  }, [])

  function updateState(next: FunnelOrderState) {
    setOverrideState(next)
    persistOrderToken(encodeFunnelState(next))
  }

  function handleLaunchUpgrade() {
    const token = encodeFunnelState(state)
    persistOrderToken(token)
    trackClientEvent('checkout_click', {
      offer: 'agentic-income-secrets',
      source: 'funnel-ready-to-connect',
    })
    router.push(`/funnel/upgrade?order=${encodeURIComponent(token)}`)
  }

  const story = SECRETS_PLAYBOOK.epiphanyBridgeStory

  return (
    <div className="py-12 sm:py-16">
      {/* Funnel Progress Stepper */}
      <nav aria-label="Funnel steps" className="mb-8 rounded-2xl border border-border bg-surface/80 p-3 sm:p-4">
        <ol className="grid gap-2 text-xs sm:grid-cols-3">
          <li className="flex items-center gap-2.5 rounded-xl border border-accent/45 bg-accent/10 px-3.5 py-2.5 font-semibold text-ink">
            <span className="font-mono text-accent">01</span>
            <span>Core Offer, Bump &amp; Skill Add-Ons</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono">02</span>
            <span>Self-Service Upgrade Path (OTO 1 &amp; Continuity)</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono">03</span>
            <span>Ready-to-Connect Fulfillment Desk</span>
          </li>
        </ol>
      </nav>

      {/* Hook & Epiphany Bridge */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface/90 p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(16,185,129,0.14),transparent_38%),radial-gradient(circle_at_15%_90%,rgba(6,182,212,0.10),transparent_42%)]"
        />
        <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
              <span>Hook · Story · Offer</span>
              <span className="text-muted">·</span>
              <span>Zero live card charges</span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Build an inspectable agentic income stream in 14 days without guessing the architecture.
            </h1>
            <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{story.hook}</p>

            <div className="mt-6 space-y-3 rounded-2xl border border-border bg-bg/65 p-5 text-sm leading-6 text-muted">
              <div className="font-mono text-xs font-semibold text-gold">Epiphany Bridge</div>
              <p>
                <strong className="text-ink">What broke: </strong>
                {story.backstory}
              </p>
              <p>
                <strong className="text-ink">What works: </strong>
                {story.epiphany}
              </p>
              <p>
                <strong className="text-ink">Your next step: </strong>
                {story.newOpportunity}
              </p>
            </div>
          </div>

          {/* Core Offer Card */}
          <div className="rounded-2xl border border-accent/40 bg-bg/85 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-accent">Core Front-End Offer</span>
              {coreItem ? <StatusBadge item={coreItem} /> : null}
            </div>
            <h2 className="mt-3 text-2xl font-bold text-ink">
              {coreItem?.name ?? 'Agentic Income Secrets: 6-Stream Playbook'}
            </h2>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold text-gold">
                {coreItem?.priceLabel ?? '$47'}
              </span>
              <span className="font-mono text-xs text-muted">one-time · ready to connect</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">{coreItem?.tagline}</p>

            <ul className="mt-5 space-y-2 text-xs leading-5 text-ink/90">
              {(coreItem?.deliverables ?? []).slice(0, 6).map((deliverable) => (
                <li key={deliverable} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{deliverable}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-xl border border-border bg-surface/80 p-3 text-xs leading-5 text-muted">
              <strong className="text-ink">Fit boundary: </strong>
              {coreItem?.fitSummary}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <a href="#order-configurator" className="cta min-h-[44px] w-full text-sm">
                Configure Bump &amp; Add-Ons Below
              </a>
              <Link href="/secrets" className="cta-secondary min-h-[44px] w-full text-sm">
                Preview All 6 Stream Chapters
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Configurator + Sticky Summary */}
      <div
        id="order-configurator"
        className="mt-12 grid gap-8 scroll-mt-24 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start"
      >
        <div className="space-y-10">
          {/* Step 1A: Order Bump */}
          {bumpItem ? (
            <section className="rounded-2xl border border-gold/45 bg-surface/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-xs font-semibold text-gold">
                  One-Time Order Bump · Add Action Worksheets
                </div>
                <StatusBadge item={bumpItem} />
              </div>

              <label className="mt-4 flex min-h-[44px] cursor-pointer items-start gap-4 rounded-xl border border-border bg-bg/70 p-4 transition-colors hover:border-gold/60">
                <input
                  type="checkbox"
                  checked={state.includeOrderBump}
                  onChange={(event) => updateState(applyOrderBump(state, event.target.checked))}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#F59E0B]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-semibold text-ink sm:text-lg">
                      Yes, add the {bumpItem.name}
                    </span>
                    <span className="font-mono text-lg font-bold text-gold">
                      +{bumpItem.priceLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{bumpItem.tagline}</p>
                  <ul className="mt-3 grid gap-1.5 text-xs text-muted sm:grid-cols-2">
                    {bumpItem.deliverables.map((deliverable) => (
                      <li key={deliverable} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        <span>{deliverable}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </label>
            </section>
          ) : null}

          {/* Step 1B: Dedicated Skill-Package Add-On Configurator */}
          <section className="rounded-2xl border border-border bg-surface/90 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="font-mono text-xs font-semibold text-accent">
                  Dedicated Skill-Package Add-Ons
                </div>
                <h2 className="mt-1 text-2xl font-semibold text-ink">
                  Pair workspace-built or proposed skill packages
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Every add-on clearly shows whether it is already built in the repository estate or staged as a proposed next build with full specifications included at fulfillment.
                </p>
              </div>
              <Link href="/catalog" className="cta-secondary min-h-[44px] shrink-0 text-xs">
                Inspect full catalog
              </Link>
            </div>

            {/* Existing Built Add-Ons */}
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                <span className="font-mono text-xs font-semibold text-accent">
                  Existing Built Skill Assets ({existingAddons.length})
                </span>
                <span className="font-mono text-[11px] text-muted">Verified repo provenance</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {existingAddons.map((addon) => {
                  const selected = state.addonIds.includes(addon.id)
                  const lineItem = summary.lineItems.find((line) => line.id === addon.id)
                  const supersedingName = lineItem?.supersededBy
                    ? (getFunnelItem(lineItem.supersededBy)?.name ?? lineItem.supersededBy)
                    : null
                  return (
                    <div
                      key={addon.id}
                      className={
                        selected
                          ? 'flex flex-col justify-between rounded-xl border border-accent bg-accent/5 p-4'
                          : 'flex flex-col justify-between rounded-xl border border-border bg-bg/65 p-4'
                      }
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge item={addon} />
                          <span className="font-mono text-base font-bold text-gold">
                            {addon.priceLabel}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-ink">{addon.name}</h3>
                        <p className="mt-1.5 text-xs leading-5 text-muted">{addon.tagline}</p>

                        <div className="mt-3 rounded-lg border border-border/80 bg-surface/70 p-2.5 font-mono text-[11px] text-muted">
                          <div className="truncate text-ink/90">{addon.provenance.repo}</div>
                          <div className="truncate">{addon.provenance.localPath}</div>
                          {addon.skillPackage ? (
                            <div className="mt-1 text-accent-2">
                              Skills: {addon.skillPackage.skillsIncluded.join(', ')}
                            </div>
                          ) : null}
                        </div>

                        {supersedingName ? (
                          <div className="mt-2 rounded-lg border border-accent/35 bg-accent/10 px-2.5 py-1.5 text-[11px] text-accent">
                            Included automatically inside {supersedingName} ($0 extra charge).
                          </div>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => updateState(toggleAddon(state, addon.id))}
                        aria-pressed={selected}
                        className={
                          selected
                            ? 'mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-accent bg-accent px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90'
                            : 'mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent'
                        }
                      >
                        {selected ? 'Selected (Click to remove)' : `Add ${addon.priceLabel} Skill Pack`}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Proposed Next Build Add-Ons */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                <span className="font-mono text-xs font-semibold text-gold">
                  Proposed Next Build Skill Packages ({proposedAddons.length})
                </span>
                <span className="font-mono text-[11px] text-muted">Full spec shipped in fulfillment</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {proposedAddons.map((addon) => {
                  const selected = state.addonIds.includes(addon.id)
                  return (
                    <div
                      key={addon.id}
                      className={
                        selected
                          ? 'flex flex-col justify-between rounded-xl border border-gold bg-gold/5 p-4'
                          : 'flex flex-col justify-between rounded-xl border border-border bg-bg/65 p-4'
                      }
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge item={addon} />
                          <span className="font-mono text-base font-bold text-gold">
                            {addon.priceLabel}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-ink">{addon.name}</h3>
                        <p className="mt-1.5 text-xs leading-5 text-muted">{addon.tagline}</p>

                        <div className="mt-3 rounded-lg border border-border/80 bg-surface/70 p-2.5 font-mono text-[11px] text-muted">
                          <div className="truncate text-ink/90">{addon.provenance.repo}</div>
                          <div className="truncate">{addon.provenance.localPath}</div>
                          {addon.skillPackage ? (
                            <div className="mt-1 text-gold">
                              Skills: {addon.skillPackage.skillsIncluded.join(', ')}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateState(toggleAddon(state, addon.id))}
                        aria-pressed={selected}
                        className={
                          selected
                            ? 'mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-gold bg-gold px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90'
                            : 'mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-gold'
                        }
                      >
                        {selected ? 'Selected (Click to remove)' : `Add ${addon.priceLabel} Proposed Pack`}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Itemized Order Summary & Ready-to-Connect Checkout Launch */}
        <aside className="rounded-2xl border border-accent/40 bg-surface/95 p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-accent">Order Summary</span>
            <span className="rounded-full border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] text-accent-2">
              ready_to_connect
            </span>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-ink">Self-service selection</h2>

          <ul className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
            {summary.lineItems.map((line) => (
              <li key={line.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={line.supersededBy ? 'text-muted line-through' : 'font-medium text-ink'}>
                    {line.name}
                  </div>
                  <div className="font-mono text-[11px] text-muted">
                    {line.assetStatus === 'existing_built' ? 'Existing built asset' : 'Proposed new asset'}
                    {line.supersededBy ? ` · included in ${line.supersededBy}` : ''}
                  </div>
                </div>
                <span className="shrink-0 font-mono font-semibold text-ink">
                  {line.supersededBy ? '$0' : formatCents(line.chargedCents, line.interval)}
                </span>
              </li>
            ))}
          </ul>

          {summary.bundleSavingsCents > 0 ? (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
              <span>Automatic bundle deduplication saved</span>
              <span className="font-mono">{summary.formattedBundleSavings}</span>
            </div>
          ) : null}

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between text-muted">
              <span>One-time total</span>
              <span className="font-mono text-ink">{summary.formattedOneTimeSubtotal}</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-ink">
              <span>Staged order total</span>
              <span className="font-mono text-2xl text-gold">{summary.formattedTotalDueToday}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunchUpgrade}
            className="cta mt-6 min-h-[44px] w-full text-center text-sm font-bold"
          >
            Continue to Self-Service Upgrades
          </button>

          <p className="mt-3 text-xs leading-5 text-muted">
            <strong className="text-ink">Checkout boundary: </strong>
            Runs in <code className="font-mono text-accent-2">ready_to_connect</code> mode. Zero live payment keys are read and zero external card charges execute. Next screen lets you review OTO 1 ($147 Operating Suite), an optional lighter downsell ($79), and continuity before viewing your fulfillment desk.
          </p>
        </aside>
      </div>
    </div>
  )
}
