'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { WaitlistForm, type WaitlistCopy } from '@/lib/demand-capture/WaitlistForm'
import type { WaitlistState } from '@/lib/demand-capture/types'

/**
 * The access band for a product whose checkout is not connected.
 *
 * The estate's rule is that an unlaunched surface is a waitlist, not a checkout:
 * give first, prove, position, then invite. So this band opens with the one thing
 * that works today (the free Starter Kit), then asks for the demand signal through
 * the shared `lib/demand-capture` form, which asks the buyer's own role, expected
 * price and reason.
 *
 * It asks the server whether an address can actually be recorded before showing a
 * form, and treats every failure to answer as closed. A form that takes an address
 * nobody stores is worse than no form.
 */

export type AccessState = 'live' | 'unreleased' | 'unconfigured' | 'gated'

const PRODUCT_ID = 'agentic-income'

const COPY: Partial<WaitlistCopy> = {
  join: 'Request access',
  joining: 'Sending...',
  quiet: 'One email when checkout opens. Nothing else.',
  waiting: '{count} people waiting.',
  intro: 'Three optional questions. They decide what gets built first and what it sells for.',
  roleLabel: 'You are',
  pricePrompt: 'What would you expect a desk like this to cost, in US dollars?',
  urgencyLabel: 'How soon',
  painPrompt: 'What would you use it for?',
  painPlaceholder: 'One line is plenty.',
  consent:
    'Email me about the Blueprint. Your address and your answers stay with this list, and every email carries an unsubscribe link.',
  closed: 'This list cannot record an address right now, so there is no form here.',
  done: 'You are on the list.',
  entered: 'You are on the list.',
  doneNoPosition: 'You are on the list.',
  enteredNoPosition: 'You are on the list.',
  doneText: 'You will hear from us when checkout opens, and not before. Nothing was charged.',
}

const HEADINGS: Record<AccessState, { title: string; body: string }> = {
  unconfigured: {
    title: 'Checkout is not connected yet.',
    body:
      'The package is finished and priced. The payment connection is not set up, so this page cannot take money today and will not pretend it can.',
  },
  unreleased: {
    title: 'Checkout is configured but not released.',
    body:
      'The payment connection exists but has not been approved for buyers yet. Nothing on this page takes money until it is.',
  },
  gated: {
    title: 'This product is not for sale yet.',
    body: 'The catalog does not permit a sale for this product, so there is no buy path here.',
  },
  live: {
    title: 'Checkout is open.',
    body:
      'Polar.sh is the merchant of record and handles VAT and sales tax. If the button above does not open for you, the form here is the fallback.',
  },
}

/** The handler reads utm_* from the API request URL, so campaign parameters ride along on it. */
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

export function BlueprintAccess({ checkoutState }: { checkoutState: AccessState }) {
  const [status, setStatus] = useState<Status>({ kind: 'checking' })
  const heading = HEADINGS[checkoutState]

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/waitlist?productId=${PRODUCT_ID}`, { signal: controller.signal, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: WaitlistState & { open?: boolean }) => {
        setStatus(data.open === true ? { kind: 'open', state: data, endpoint: waitlistEndpoint() } : { kind: 'closed' })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setStatus({ kind: 'closed' })
      })
    return () => controller.abort()
  }, [])

  return (
    <section id="request-access" className="bp-band scroll-mt-24" aria-labelledby="access-title">
      <div className="bp-access">
        <div className="bp-access-copy">
          <h2 id="access-title">{heading.title}</h2>
          <p>{heading.body}</p>
          <p>
            When it does open, Polar.sh is the merchant of record and issues the receipt, the files
            arrive as one download, and the 30-day refund runs from the receipt reply.
          </p>

          <div className="bp-gift">
            <h3>Start with the free Starter Kit</h3>
            <p>
              Two files, delivered on this site, no email. It is the free first rung of the same
              four-stage ladder the Blueprint describes.
            </p>
            <Link href="/delivery/starter-kit" className="cta-secondary">
              Open the Starter Kit
            </Link>
          </div>
        </div>

        <div className="bp-form">
          <h3>Leave an address</h3>
          <p className="bp-form-note">
            One email when checkout opens. Joining charges nothing and is not an order.
          </p>

          <div className="bp-form-body" aria-live="polite">
            {status.kind === 'checking' ? (
              <p className="wl-note" role="status">
                Checking whether the list can take an address.
              </p>
            ) : null}

            {status.kind === 'open' ? (
              <WaitlistForm
                productId={PRODUCT_ID}
                productName="the Agentic Income Blueprint"
                initialState={status.state}
                endpoint={status.endpoint}
                placeholder="you@example.com"
                copy={COPY}
              />
            ) : null}

            {status.kind === 'closed' ? (
              <div className="wl-panel" role="status">
                <p className="wl-panel-title">The list is closed right now.</p>
                <p className="wl-panel-text">
                  It cannot record an address at the moment, so there is no form and nothing you type
                  here would be saved. The Starter Kit above needs no address.
                </p>
              </div>
            ) : null}

            <noscript>
              <p className="wl-note">
                The list needs JavaScript. The Starter Kit above does not.
              </p>
            </noscript>
          </div>
        </div>
      </div>
    </section>
  )
}
