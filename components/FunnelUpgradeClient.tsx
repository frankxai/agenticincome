'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { formatCents, getFunnelItem } from '@/lib/funnel-catalog'
import {
  computeOrderSummary,
  createDefaultFunnelState,
  decideDownsell,
  decideOto1,
  decodeFunnelState,
  encodeFunnelState,
  setSprintInterest,
  toggleContinuity,
  type FunnelOrderState,
} from '@/lib/checkout-adapter'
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
    // Ignore storage errors in private contexts.
  }
}

export function FunnelUpgradeClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [overrideState, setOverrideState] = useState<FunnelOrderState | null>(null)

  const orderParam = searchParams.get('order')
  const baseState = useMemo(() => {
    if (orderParam) return decodeFunnelState(orderParam)
    if (storageToken) return decodeFunnelState(storageToken)
    return createDefaultFunnelState()
  }, [orderParam, storageToken])

  const state = overrideState ?? baseState
  const summary = useMemo(() => computeOrderSummary(state), [state])
  const currentToken = useMemo(() => encodeFunnelState(state), [state])

  const oto1Item = getFunnelItem('secrets-operating-suite')
  const downsellItem = getFunnelItem('secrets-builder-essentials')
  const continuityItem = getFunnelItem('private-intel')
  const sprintItem = getFunnelItem('implementation-sprint')

  function updateState(next: FunnelOrderState) {
    setOverrideState(next)
    persistOrderToken(encodeFunnelState(next))
  }

  function handleContinueToFulfillment(sourceLabel: string) {
    const token = encodeFunnelState(state)
    persistOrderToken(token)
    trackClientEvent('checkout_click', {
      offer:
        state.oto1Decision === 'accepted'
          ? 'secrets-operating-suite'
          : state.downsellDecision === 'accepted'
            ? 'secrets-builder-essentials'
            : 'agentic-income-secrets',
      source: sourceLabel,
    })
    router.push(`/funnel/fulfillment?order=${encodeURIComponent(token)}`)
  }

  return (
    <div className="py-12 sm:py-16">
      {/* Progress Stepper + Back Link */}
      <nav aria-label="Funnel steps" className="mb-8 rounded-2xl border border-border bg-surface/80 p-3 sm:p-4">
        <ol className="grid gap-2 text-xs sm:grid-cols-3">
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono text-accent">01</span>
            <Link href={`/funnel?order=${encodeURIComponent(currentToken)}`} className="hover:text-ink">
              Core Offer &amp; Skill Add-Ons (Edit)
            </Link>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-accent/45 bg-accent/10 px-3.5 py-2.5 font-semibold text-ink">
            <span className="font-mono text-accent">02</span>
            <span>Self-Service Upgrades (OTO 1 &amp; Continuity)</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono">03</span>
            <span>Ready-to-Connect Fulfillment Desk</span>
          </li>
        </ol>
      </nav>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-xs font-semibold text-gold">
            Step 2 of 3 · Self-Service Upgrade Path
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-ink sm:text-4xl">
            Optional Operating Upgrades Before Fulfillment
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Upgrade once with automatic bundle deduplication (never double-charged for items you already picked), or skip straight to your staged fulfillment desk at any step.
          </p>
        </div>
        <Link
          href={`/funnel?order=${encodeURIComponent(currentToken)}`}
          className="cta-secondary min-h-[44px] text-sm"
        >
          Back to Funnel Selection
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
        <div className="space-y-8">
          {/* OTO 1 Upsell */}
          {oto1Item ? (
            <section className="rounded-3xl border border-accent/45 bg-surface/90 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
                  OTO 1 Upgrade · Save $124 vs Standalone ($271 Value)
                </span>
                <span className="font-mono text-xs text-muted">{oto1Item.statusBadge}</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">{oto1Item.name}</h2>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-gold">{oto1Item.priceLabel}</span>
                <span className="font-mono text-sm text-muted line-through">$271 standalone</span>
                <span className="font-mono text-xs text-accent">
                  Supersedes core $47 + overlapping add-ons automatically
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">{oto1Item.tagline}</p>

              <ul className="mt-5 grid gap-2.5 text-sm text-ink/90 sm:grid-cols-2">
                {oto1Item.deliverables.map((deliverable) => (
                  <li key={deliverable} className="flex gap-2 rounded-xl border border-border/70 bg-bg/60 p-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="text-xs leading-5">{deliverable}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => updateState(decideOto1(state, 'accepted'))}
                  aria-pressed={state.oto1Decision === 'accepted'}
                  className={
                    state.oto1Decision === 'accepted'
                      ? 'inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-accent bg-accent px-6 py-3 text-sm font-bold text-bg'
                      : 'cta min-h-[44px] flex-1 text-sm'
                  }
                >
                  {state.oto1Decision === 'accepted'
                    ? 'Upgrade Added: Complete Operating Suite ($147)'
                    : 'Accept Upgrade ($147 · Save $124)'}
                </button>
                <button
                  type="button"
                  onClick={() => updateState(decideOto1(state, 'declined'))}
                  aria-pressed={state.oto1Decision === 'declined'}
                  className={
                    state.oto1Decision === 'declined'
                      ? 'inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-gold bg-gold/15 px-6 py-3 text-sm font-semibold text-gold'
                      : 'cta-secondary min-h-[44px] flex-1 text-sm'
                  }
                >
                  No thanks, show lighter option
                </button>
              </div>
            </section>
          ) : null}

          {/* OTO 1 Downsell (rendered strictly when oto1Decision === 'declined') */}
          {state.oto1Decision === 'declined' && downsellItem ? (
            <section
              aria-live="polite"
              className="rounded-3xl border border-gold/50 bg-surface/90 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-xs font-semibold text-gold">
                  OTO 1 Downsell · Lighter Governance Bundle (Save $7)
                </span>
                <span className="font-mono text-xs text-muted">{downsellItem.statusBadge}</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-ink">{downsellItem.name}</h2>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-gold">{downsellItem.priceLabel}</span>
                <span className="font-mono text-sm text-muted line-through">$86 standalone</span>
                <span className="font-mono text-xs text-accent">
                  Supersedes core $47 + standalone Claims Guard $39
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">{downsellItem.tagline}</p>

              <ul className="mt-4 space-y-2 text-xs leading-5 text-ink/90">
                {downsellItem.deliverables.map((deliverable) => (
                  <li key={deliverable} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{deliverable}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => updateState(decideDownsell(state, 'accepted'))}
                  aria-pressed={state.downsellDecision === 'accepted'}
                  className={
                    state.downsellDecision === 'accepted'
                      ? 'inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-gold bg-gold px-6 py-3 text-sm font-bold text-bg'
                      : 'inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-gold/60 bg-gold/15 px-6 py-3 text-sm font-bold text-gold hover:bg-gold/25'
                  }
                >
                  {state.downsellDecision === 'accepted'
                    ? 'Downsell Added: Builder Essentials ($79)'
                    : 'Accept Downsell ($79 · Save $7)'}
                </button>
                <button
                  type="button"
                  onClick={() => updateState(decideDownsell(state, 'declined'))}
                  aria-pressed={state.downsellDecision === 'declined'}
                  className="cta-secondary min-h-[44px] flex-1 text-sm"
                >
                  No thanks, keep my core selection
                </button>
              </div>
            </section>
          ) : null}

          {/* OTO 2 Continuity & Apex Service */}
          <section className="rounded-3xl border border-border bg-surface/90 p-6 sm:p-8">
            <div className="font-mono text-xs font-semibold text-accent-2">
              Step 3 · Optional Continuity &amp; Scoped Implementation
            </div>
            <h2 className="mt-2 text-2xl font-bold text-ink">
              Add monthly partner-term intelligence or flag sprint scope interest
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {continuityItem ? (
                <label className="flex min-h-[44px] cursor-pointer flex-col justify-between rounded-2xl border border-border bg-bg/70 p-5 transition-colors hover:border-accent-2">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-accent-2">
                        OTO 2 Continuity · {continuityItem.statusBadge}
                      </span>
                      <input
                        type="checkbox"
                        checked={state.includeContinuity}
                        onChange={(event) => updateState(toggleContinuity(state, event.target.checked))}
                        className="h-5 w-5 shrink-0 accent-[#06B6D4]"
                      />
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-ink">{continuityItem.name}</h3>
                    <div className="mt-1 font-mono text-xl font-bold text-gold">
                      {continuityItem.priceLabel}
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted">{continuityItem.tagline}</p>
                  </div>
                  <div className="mt-4 font-mono text-[11px] text-muted">
                    {state.includeContinuity ? 'Included in staged manifest' : 'Optional monthly briefing'}
                  </div>
                </label>
              ) : null}

              {sprintItem ? (
                <label className="flex min-h-[44px] cursor-pointer flex-col justify-between rounded-2xl border border-border bg-bg/70 p-5 transition-colors hover:border-gold">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-gold">
                        Apex Tier · Scope-First
                      </span>
                      <input
                        type="checkbox"
                        checked={state.sprintInterest}
                        onChange={(event) => updateState(setSprintInterest(state, event.target.checked))}
                        className="h-5 w-5 shrink-0 accent-[#F59E0B]"
                      />
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-ink">{sprintItem.name}</h3>
                    <div className="mt-1 font-mono text-xl font-bold text-ink">
                      {sprintItem.priceLabel}
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted">{sprintItem.tagline}</p>
                  </div>
                  <div className="mt-4 font-mono text-[11px] text-muted">
                    {state.sprintInterest
                      ? 'Scope packet included in fulfillment ($0 online charge)'
                      : 'No on-site payment · scope brief first'}
                  </div>
                </label>
              ) : null}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => handleContinueToFulfillment('funnel-upgrade-continue')}
                className="cta min-h-[44px] flex-1 text-sm font-bold"
              >
                Continue to Fulfillment Desk
              </button>
              <button
                type="button"
                onClick={() => handleContinueToFulfillment('funnel-upgrade-skip')}
                className="cta-secondary min-h-[44px] text-sm"
              >
                Skip All &amp; View Deliverables
              </button>
            </div>
          </section>
        </div>

        {/* Live Itemized Summary Sidebar */}
        <aside className="rounded-2xl border border-accent/40 bg-surface/95 p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-accent">Updated Order</span>
            <span className="rounded-full border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] text-accent-2">
              ready_to_connect
            </span>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-ink">Itemized manifest preview</h2>

          <ul className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
            {summary.lineItems.map((line) => (
              <li key={line.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={line.supersededBy ? 'text-muted line-through' : 'font-medium text-ink'}>
                    {line.name}
                  </div>
                  {line.supersededBy ? (
                    <div className="font-mono text-[11px] text-accent">
                      Superseded by {line.supersededBy} ($0)
                    </div>
                  ) : null}
                </div>
                <span className="shrink-0 font-mono font-semibold text-ink">
                  {line.supersededBy ? '$0' : formatCents(line.chargedCents, line.interval)}
                </span>
              </li>
            ))}
          </ul>

          {summary.bundleSavingsCents > 0 ? (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
              <span>Bundle savings applied</span>
              <span className="font-mono">{summary.formattedBundleSavings}</span>
            </div>
          ) : null}

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between text-muted">
              <span>One-time subtotal</span>
              <span className="font-mono text-ink">{summary.formattedOneTimeSubtotal}</span>
            </div>
            <div className="flex items-center justify-between text-muted">
              <span>Monthly continuity</span>
              <span className="font-mono text-ink">{summary.formattedMonthlyRecurring}</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-ink">
              <span>Staged order total</span>
              <span className="font-mono text-2xl text-gold">{summary.formattedTotalDueToday}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleContinueToFulfillment('funnel-upgrade-sidebar')}
            className="cta mt-6 min-h-[44px] w-full text-center text-sm font-bold"
          >
            Continue to Fulfillment Desk
          </button>
        </aside>
      </div>
    </div>
  )
}
