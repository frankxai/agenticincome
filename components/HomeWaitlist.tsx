'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { WaitlistForm, type WaitlistCopy } from '@/lib/demand-capture/WaitlistForm'
import type { WaitlistState } from '@/lib/demand-capture/types'

const PRODUCT_ID = 'agentic-income'

const COPY: Partial<WaitlistCopy> = {
  join: 'Join the waitlist',
  quiet: 'One email when new packs open. Nothing else.',
  consent: 'Email me when new Agentic Income packs open. I can unsubscribe from any email.',
  intro: 'Three optional questions. They help decide what gets built first.',
  doneText: 'You are on the list. Your next step is below: the fit check gives you its answer in your browser before it asks for an address.',
  doneNoPosition: 'You are on the list.',
  done: 'You are on the list.',
  entered: 'You are on the list.',
  enteredNoPosition: 'You are on the list.',
}

/** The handler reads utm_* from the API request URL, so the landing page's campaign parameters ride along on it. */
function waitlistEndpoint() {
  const utm = new URLSearchParams()
  for (const [key, value] of new URLSearchParams(window.location.search)) {
    if (key.startsWith('utm_') && utm.size < 8) utm.set(key, value.slice(0, 100))
  }
  const query = utm.toString()
  return query ? `/api/waitlist?${query}` : '/api/waitlist'
}

/**
 * Capture block for the homepage. It asks the server whether the list can record an address, and shows nothing until
 * the answer is yes: an invitation to a list nobody can join sends a buyer to a dead end.
 */
export function HomeWaitlist() {
  const [open, setOpen] = useState<{ state: WaitlistState; endpoint: string } | null>(null)
  const block = useRef<HTMLElement>(null)

  // The block appears and changes height (form, questions, confirmed). The delivery-route deck below is pinned
  // from positions ScrollTrigger measured earlier, so a resize here refreshes them. The import is lazy and shares the
  // gsap chunk the motion layer already loads; refresh is a no-op when no trigger exists.
  useEffect(() => {
    const el = block.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let frame = 0
    // Seed from the mounted height. ResizeObserver fires once on observe(); a
    // baseline of 0 would treat that first callback as a resize and refresh pins
    // that were already measured with this block in the document.
    let last = el.offsetHeight
    const refreshPins = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        import('gsap/ScrollTrigger')
          .then(({ ScrollTrigger }) => ScrollTrigger.refresh())
          .catch(() => {})
      })
    }
    // open going from null to a state mounts this section after first paint, so
    // pin positions measured while it was absent need one refresh here.
    refreshPins()
    const observer = new ResizeObserver(() => {
      const height = el.offsetHeight
      if (height === last) return
      last = height
      refreshPins()
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [open])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/waitlist?productId=${PRODUCT_ID}`, { signal: controller.signal, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: WaitlistState & { open?: boolean }) => {
        if (data.open === true) setOpen({ state: data, endpoint: waitlistEndpoint() })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  if (!open) return null
  return (
    <section ref={block} className="home-waitlist section-band" id="waitlist" aria-labelledby="waitlist-title">
      <div className="home-waitlist-inner">
        <div className="home-waitlist-copy">
          <p className="kicker">Waitlist</p>
          <h2 id="waitlist-title">Hear when the next pack opens</h2>
          <p>
            Some packs are still being built and are not on sale. Leave an address and you get one email when new access
            opens. Joining charges nothing.
          </p>
        </div>

        <div className="home-waitlist-form" aria-live="polite">
          <WaitlistForm
            productId={PRODUCT_ID}
            productName="Agentic Income"
            initialState={open.state}
            endpoint={open.endpoint}
            placeholder="you@example.com"
            copy={COPY}
          />

          <p className="wl-next">
            <span className="wl-label">Next step</span>
            <Link href="/start" className="wl-link">Run the fit check</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
