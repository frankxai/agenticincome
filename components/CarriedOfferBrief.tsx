'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'

export const CARRIED_BRIEF_KEY = 'ai_carried_offer_brief_v1'
const CARRIED_BRIEF_EVENT = 'ai-carried-brief-change'

export type CarriedBriefPayload = {
  offer: string
  buyer: string
  currency: string
  unitPrice: number
  unitCost: number
  contribution: number
  marginPercent: number | null
  experiment: string
  successCriterion: string
  savedAt: string
}

let cachedRaw: string | null = null
let cachedParsed: CarriedBriefPayload | null = null

function subscribeCarriedBrief(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  const handler = () => callback()
  window.addEventListener('storage', handler)
  window.addEventListener(CARRIED_BRIEF_EVENT, handler)
  return () => {
    window.removeEventListener('storage', handler)
    window.removeEventListener(CARRIED_BRIEF_EVENT, handler)
  }
}

function getCarriedBriefSnapshot(): CarriedBriefPayload | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(CARRIED_BRIEF_KEY)
    if (raw === cachedRaw) return cachedParsed
    cachedRaw = raw
    if (!raw) {
      cachedParsed = null
      return null
    }
    const parsed = JSON.parse(raw) as Partial<CarriedBriefPayload>
    if (typeof parsed.offer === 'string' && parsed.offer.trim() && typeof parsed.buyer === 'string') {
      cachedParsed = parsed as CarriedBriefPayload
      return cachedParsed
    }
    cachedParsed = null
    return null
  } catch {
    cachedRaw = null
    cachedParsed = null
    return null
  }
}

function getServerBriefSnapshot(): CarriedBriefPayload | null {
  return null
}

export function CarriedOfferBrief() {
  const brief = useSyncExternalStore(
    subscribeCarriedBrief,
    getCarriedBriefSnapshot,
    getServerBriefSnapshot
  )

  if (!brief) return null

  const money = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: brief.currency || 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })

  function dismiss() {
    cachedRaw = null
    cachedParsed = null
    try {
      window.sessionStorage.removeItem(CARRIED_BRIEF_KEY)
      window.dispatchEvent(new Event(CARRIED_BRIEF_EVENT))
    } catch {
      // Ignore storage failures.
    }
  }

  return (
    <aside
      aria-label="Carried-over offer brief"
      className="mt-8 rounded-2xl border border-gold/40 bg-surface/90 p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="kicker">From your offer workbench</div>
          <h2 className="mt-2 text-2xl font-semibold text-ink">
            The Blueprint turns this brief into the full operating desk ($67).
          </h2>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Clear brief
        </button>
      </div>

      <dl className="mt-5 grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">Offer</dt>
          <dd className="mt-1 font-medium text-ink">{brief.offer}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">Target buyer</dt>
          <dd className="mt-1 text-muted">{brief.buyer}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">Modeled contribution</dt>
          <dd className="mt-1 font-mono font-semibold text-gold">
            {money.format(brief.contribution)} / sale
            {brief.marginPercent !== null ? ` (${brief.marginPercent}% margin)` : ''}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted">
        <span>Next experiment: {brief.experiment}</span>
        <Link href="/workbench/offer-brief" className="font-semibold text-accent hover:underline">
          Edit brief in workbench
        </Link>
      </div>
    </aside>
  )
}
