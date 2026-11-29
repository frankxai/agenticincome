'use client'

import Link from 'next/link'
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
 * /api/waitlist) instead of a purchase affordance. The waitlist state arrives
 * from the server component, so the first paint is already the truth: no
 * checking state, no layout shift where the action sits.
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

export function FoundingReserve({
  checkoutLive,
  priceLabel,
  waitlist,
}: {
  checkoutLive: boolean
  priceLabel: string
  /** Server-read state. null means the list could not be read, which is treated as closed. */
  waitlist: WaitlistState | null
}) {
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
          Checkout is open. Polar is the merchant of record: receipt, tax, and the files on one order.
        </p>
      </div>
    )
  }

  if (waitlist) {
    return (
      <div className="fw-reserve-body">
        <WaitlistForm
          productId={PRODUCT_ID}
          productName="the Income Architecture Blueprint"
          foundingBenefit="A founding place: the price held for life, your name in the charter list, and the window closes once."
          initialState={waitlist}
          placeholder="you@example.com"
          copy={COPY}
        />
        <p className="fw-reserve-note">
          Reservations are open and checkout is not. No payment is taken on this page. The first email you get is the
          one that opens checkout.
        </p>
      </div>
    )
  }

  return (
    <div className="fw-reserve-body">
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
    </div>
  )
}
