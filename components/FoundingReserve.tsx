'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PolarCheckoutButton } from '@/components/PolarCheckoutButton'
import { WaitlistForm, type WaitlistCopy } from '@/lib/demand-capture/WaitlistForm'
import type { WaitlistState } from '@/lib/demand-capture/types'

const PRODUCT_ID = 'agentic-income'

/**
 * The one action on the founding page: reserve a place.
 *
 * Two doors, and the server decides which one is real. When checkout for the
 * Blueprint is live the button opens a real Polar session (POST /api/checkout,
 * catalog gated in lib/polar.ts). When it is not, this renders the estate's
 * standard demand capture (lib/demand-capture, a DemandSignal row through
 * /api/waitlist) instead of a purchase affordance. If the list cannot take an
 * address either, it says so and shows no form, because a form that records
 * nothing is worse than none.
 *
 * Nothing here counts, estimates, or times anything.
 */

const COPY: Partial<WaitlistCopy> = {
  join: 'Reserve a founding place',
  joining: 'Reserving...',
  quiet: 'One email when checkout opens. Nothing else.',
  consent:
    'Email me about the founding window for the Income Architecture Blueprint. I can leave the list from any email.',
  intro: 'Three optional questions. They decide what gets built first.',
  done: 'Reserved. You are number {n}.',
  doneNoPosition: 'Reserved.',
  entered: 'Reserved. You are number {n}.',
  enteredNoPosition: 'Reserved.',
  doneText: 'You are on the founding list. The next email is the one that opens checkout for {product}.',
  closed: 'Reservations are not connected yet, so nothing can be recorded here.',
}

/** The landing page's campaign parameters ride along, as they do on the homepage capture. */
function waitlistEndpoint() {
  const utm = new URLSearchParams()
  for (const [key, value] of new URLSearchParams(window.location.search)) {
    if (key.startsWith('utm_') && utm.size < 8) utm.set(key, value.slice(0, 100))
  }
  const query = utm.toString()
  return query ? `/api/waitlist?${query}` : '/api/waitlist'
}

type Status =
  | { kind: 'checking' }
  | { kind: 'open'; state: WaitlistState; endpoint: string }
  | { kind: 'closed' }

export function FoundingReserve({
  checkoutLive,
  priceLabel,
}: {
  checkoutLive: boolean
  priceLabel: string
}) {
  const [status, setStatus] = useState<Status>({ kind: 'checking' })

  useEffect(() => {
    if (checkoutLive) return
    const controller = new AbortController()
    fetch(`/api/waitlist?productId=${PRODUCT_ID}`, { signal: controller.signal, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: WaitlistState & { open?: boolean }) => {
        setStatus(
          data.open === true ? { kind: 'open', state: data, endpoint: waitlistEndpoint() } : { kind: 'closed' },
        )
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setStatus({ kind: 'closed' })
      })
    return () => controller.abort()
  }, [checkoutLive])

  if (checkoutLive) {
    return (
      <div className="fw-reserve-body">
        <PolarCheckoutButton
          productId="blueprint"
          source="founding-window"
          gatedHref="#reserve"
          gatedCta="Reserve a founding place"
          buyLabel={`Reserve for ${priceLabel}`}
          className="cta fw-cta"
        />
        <p className="fw-reserve-note">
          Checkout is open. Polar is the merchant of record: it issues the receipt, handles tax, and delivers the files
          on the same order.
        </p>
      </div>
    )
  }

  return (
    <div className="fw-reserve-body" aria-live="polite">
      {status.kind === 'checking' ? (
        <p className="fw-reserve-note" role="status">
          Checking whether reservations are open.
        </p>
      ) : null}

      {status.kind === 'open' ? (
        <>
          <WaitlistForm
            productId={PRODUCT_ID}
            productName="the Income Architecture Blueprint"
            foundingBenefit="A founding place: the $67 price held for life, your name in the charter list, and the window closes once."
            initialState={status.state}
            endpoint={status.endpoint}
            placeholder="you@example.com"
            copy={COPY}
          />
          <p className="fw-reserve-note">
            Reservations are open and checkout is not. No payment is taken on this page. The first email you get is the
            one that opens checkout.
          </p>
        </>
      ) : null}

      {status.kind === 'closed' ? (
        <div className="wl-panel" role="status">
          <p className="wl-panel-title">Reservations are not connected yet.</p>
          <p className="wl-panel-text">
            The list cannot take an address right now, so there is no form here and nothing you type would be saved. No
            payment is taken on this page either.
          </p>
          <p className="wl-panel-text">
            <Link href="/offers/blueprint" className="fw-inline-link">
              Read the full Blueprint offer
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  )
}
