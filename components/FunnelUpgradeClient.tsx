'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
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
import { BottomOrderBar } from './funnel/BottomOrderBar'
import { BoundaryNote } from './funnel/BoundaryNote'
import { DocumentFrame } from './funnel/DocumentFrame'
import { FunnelRail } from './funnel/FunnelRail'
import { OrderReceipt } from './funnel/OrderReceipt'
import { PriceLine } from './funnel/PriceLine'
import { StatusTag } from './funnel/StatusTag'
import styles from './funnel/dossier.module.css'

const STORAGE_KEY = 'agenticincome_funnel_order_v1'
const STORAGE_EVENT = 'agenticincome-funnel-storage'

const SUITE_HERO_ITEMS = [
  { id: 'agentic-income-secrets', name: '6-stream playbook' },
  { id: 'blueprint', name: 'Blueprint desk' },
  { id: 'abos-pack-bundle', name: 'Business OS four-pack' },
  { id: 'pathfinder-skill-addon', name: 'Pathfinder' },
  { id: 'affiliate-ops-skill-addon', name: 'Affiliate Ops' },
] as const

const SUITE_OUTCOMES = [
  'The Agentic Income Blueprint: the seven-file git desk with the install sequence, the coding-tool matrix, the 12-row payer ledger, the four-stage offer ladder, and the merchant checklist.',
  'The Agentic Business OS four-pack: Claims Guard, Business Intelligence, Design Contract, and Weekly Rhythm, installed as plain-text skills inside your repo.',
  'Pathfinder: an eight-step route choice with rejected alternatives logged, plus a seven-day proof plan with expected, edge, and blocked cases.',
  'Affiliate Ops and Audit: the verified program catalog, the coverage audit, and the T0 to T3 boundary where the agent prepares packets and a person clicks submit.',
  'One checkout, deduplicated when it opens. Anything you already own comes off the total, so no file is charged twice.',
] as const

const CONTINUITY_ITEMS = [
  'One dated brief, YYYY-MM-BRIEF.md, with the month in the filename so you can tell editions apart.',
  'A change table for commission rates and cookie windows, each row carrying the vendor page it came from and the date it was checked.',
  'Three researched comparison opportunities with buyer-intent notes, so the page has a reason to exist beyond search volume.',
  'An async Q and A window for questions inside the scope of the brief.',
] as const

const DOWNSELL_POINTS = [
  'The 6-Stream Playbook: all six chapters, the reader, and the bundle. $47 on its own.',
  'Claims Guard: five gates, installable in Claude Code, Codex, OpenCode, or Cursor. $39 on its own.',
  '$86 if you bought them separately. $79 here.',
  'No Blueprint, no four-pack, no Pathfinder, no Affiliate Ops. If you do not need them this month, do not pay for them.',
] as const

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

function nameOf(id: string) {
  return getFunnelItem(id)?.name ?? id
}

export function FunnelUpgradeClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [overrideState, setOverrideState] = useState<FunnelOrderState | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const downsellHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const orderParam = searchParams.get('order')
  const baseState = useMemo(() => {
    if (orderParam) return decodeFunnelState(orderParam)
    if (storageToken) return decodeFunnelState(storageToken)
    return createDefaultFunnelState()
  }, [orderParam, storageToken])

  const state = overrideState ?? baseState
  const summary = useMemo(() => computeOrderSummary(state), [state])
  const acceptedSummary = useMemo(
    () => computeOrderSummary(decideOto1(state, 'accepted')),
    [state],
  )
  const currentToken = useMemo(() => encodeFunnelState(state), [state])

  const previousDecision = useRef(state.oto1Decision)
  useEffect(() => {
    const declinedNow = state.oto1Decision === 'declined'
    const changed = previousDecision.current !== state.oto1Decision
    previousDecision.current = state.oto1Decision
    if (!declinedNow || !changed) return
    setAnnouncement(
      'The suite decision is closed. Showing Builder Essentials, the lighter two-piece option.',
    )
    const frame = requestAnimationFrame(() => downsellHeadingRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [state.oto1Decision])

  const oto1Item = getFunnelItem('secrets-operating-suite')
  const downsellItem = getFunnelItem('secrets-builder-essentials')
  const continuityItem = getFunnelItem('private-intel')
  const sprintItem = getFunnelItem('implementation-sprint')

  const suiteIds = oto1Item?.includedItemIds ?? []
  const suiteIdSet = new Set(suiteIds)
  const suitePriceCents = oto1Item?.priceCents ?? 14700
  const suiteNestedIds = new Set(
    suiteIds.flatMap((id) => getFunnelItem(id)?.includedItemIds ?? []),
  )
  const suitePriceParts = suiteIds
    .filter((id) => !suiteNestedIds.has(id))
    .map((id) => getFunnelItem(id)?.priceCents ?? 0)
    .filter((cents) => cents > 0)
  const suiteStandaloneCents = suitePriceParts.reduce((sum, cents) => sum + cents, 0)
  const suiteDifferenceCents = Math.max(0, suiteStandaloneCents - suitePriceCents)

  const suiteHeroItems = SUITE_HERO_ITEMS.map((entry) => ({
    ...entry,
    priceCents: getFunnelItem(entry.id)?.priceCents ?? 0,
  }))

  const replaced = summary.lineItems.filter(
    (line) => !line.supersededBy && suiteIdSet.has(line.id),
  )
  const replacedNames = replaced.map((line) => line.name)
  const replacedSum = replaced.reduce((sum, line) => sum + line.unitPriceCents, 0)
  const addedNames = suiteIds
    .filter((id) => !summary.lineItems.some((line) => line.id === id))
    .map((id) => nameOf(id))
  const kept = summary.chargedLineItems.filter((line) => !suiteIdSet.has(line.id))
  const keptNames = kept.map((line) => line.name)
  const keptSum = kept.reduce((sum, line) => sum + line.chargedCents, 0)

  const deltaCents = acceptedSummary.oneTimeSubtotalCents - summary.oneTimeSubtotalCents
  const deltaLabel =
    deltaCents === 0
      ? 'no change'
      : `${deltaCents > 0 ? '+' : '-'}${formatCents(Math.abs(deltaCents))}`

  const continuityPriceLabel = continuityItem
    ? `${formatCents(continuityItem.priceCents)}/month`
    : '$19/month'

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

  const showDownsell = state.oto1Decision === 'declined' && Boolean(downsellItem)

  return (
    <div className={styles.shell}>
      <FunnelRail current={2} token={currentToken} />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <section className={styles.hero} aria-labelledby="upgrade-title">
        <div className="dos-hero-copy">
          <p className="dos-product-line">
            Agentic Income Secrets
            <span>/ the order, step 02</span>
          </p>
          <h1 id="upgrade-title" className="dos-hero-title">
            Add the working desk and the audit trail
          </h1>
          <p className="dos-lede">
            The playbook tells you which stream. The suite gives you the files, the checks, and the
            partner workflow to run it.
          </p>
          <div className="dos-price-row">
            <PriceLine amount="$147" note="one payment, five items" />
            <StatusTag state="proposed">proposed build</StatusTag>
          </div>
          <p className="dos-meta">
            Optional. The playbook is a complete product without it, and the decline stays on the
            page.
          </p>
        </div>

        <div>
          <p className="dos-meta">the five items inside, at catalogue prices</p>
          <ol className={`${styles.clockList} mt-3`}>
            {suiteHeroItems.map((item, index) => (
              <li key={item.id} className={styles.clockItem}>
                <span className={styles.clockNum}>{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{item.name}</strong> {formatCents(item.priceCents)}
                </span>
              </li>
            ))}
          </ol>
          <p className="dos-meta mt-4">
            Sum of catalogue prices: {formatCents(suiteStandaloneCents)}. The suite is{' '}
            {formatCents(suitePriceCents)}.
          </p>
        </div>
      </section>

      <div className={styles.orderGrid}>
        <div>
          {!showDownsell && oto1Item ? (
            <div className={styles.paper}>
              <DocumentFrame tab="bundle / operating suite" note="optional">
                <div className={styles.paperHeadRow}>
                  <p className={styles.paperKicker}>optional bundle / one payment</p>
                  <StatusTag state="proposed">proposed build</StatusTag>
                </div>
                <h2 className={styles.paperTitle}>What changes against your selection</h2>
                <p className={styles.paperSub}>
                  The playbook tells you which stream. The suite gives you the files, the checks, and
                  the partner workflow to run it.
                </p>
                <div className={styles.paperPrice}>
                  <span className={styles.paperAmount}>{formatCents(suitePriceCents)}</span>
                  <span className={styles.paperAmountNote}>
                    one payment; {formatCents(suiteStandaloneCents)} at catalogue prices
                  </span>
                </div>

                <div className={styles.compare}>
                  <div className={styles.compareCell}>
                    <span className={styles.compareLabel}>your selection today</span>
                    <span className={styles.compareValue}>{summary.formattedOneTimeSubtotal}</span>
                    <span className={styles.compareNote}>
                      one-time, before the suite
                    </span>
                  </div>
                  <div className={styles.compareCell}>
                    <span className={styles.compareLabel}>with the suite</span>
                    <span className={styles.compareValue}>
                      {acceptedSummary.formattedOneTimeSubtotal}
                    </span>
                    <span className={styles.compareNote}>
                      suite plus the items it does not include
                    </span>
                  </div>
                </div>

                <p className={`${styles.paperSub} mt-3`}>
                  Difference against your selection: <strong>{deltaLabel}</strong> one-time.
                </p>

                <ul className={styles.changeList}>
                  <li>
                    <b>replaces</b>
                    <span>
                      {replacedNames.length > 0
                        ? `${replacedNames.join(', ')} (${formatCents(replacedSum)} total)`
                        : 'nothing yet'}
                    </span>
                  </li>
                  <li>
                    <b>adds</b>
                    <span>
                      {addedNames.length > 0
                        ? addedNames.join(', ')
                        : 'nothing new; these items are already in your selection'}
                    </span>
                  </li>
                  <li>
                    <b>keeps</b>
                    <span>
                      {keptNames.length > 0
                        ? `${keptNames.join(', ')} (${formatCents(keptSum)}) at list price`
                        : 'no other items, so the suite is the whole order'}
                    </span>
                  </li>
                </ul>

                <div className={styles.arithmetic}>
                  <p className={styles.mathLine}>
                    {suitePriceParts.map((cents) => formatCents(cents)).join(' + ')} ={' '}
                    {formatCents(suiteStandaloneCents)}
                  </p>
                  <p className={styles.mathNote}>
                    <strong>Sum of catalogue prices</strong> for the five items inside the suite. This
                    is arithmetic from this site&apos;s price list, not a value claim.
                  </p>
                  <p className={`${styles.mathLine} mt-2`}>
                    {formatCents(suiteStandaloneCents)} - {formatCents(suitePriceCents)} ={' '}
                    {formatCents(suiteDifferenceCents)}
                  </p>
                  <p className={styles.mathNote}>
                    The <strong>{formatCents(suiteDifferenceCents)} difference</strong> is arithmetic,
                    not a discount invented for the page. If you already own a piece, checkout removes
                    it and the total drops again.
                  </p>
                </div>

                <div className={styles.paperRule}>
                  <p className={styles.paperKicker}>what the suite adds</p>
                  <ul className={styles.paperList}>
                    {SUITE_OUTCOMES.map((line, index) => (
                      <li key={line}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.paperRule}>
                  <p className={styles.paperSub}>
                    <strong>$47 answers one question:</strong> which stream fits your proof and your
                    calendar.
                  </p>
                  <p className={`${styles.paperSub} mt-2`}>
                    <strong>$147 answers the next three:</strong> what desk you run it on, what passes
                    review before you publish, and who audits the partner links after the page is live.
                    Same playbook. The Blueprint desk, the four governance packs, Pathfinder, and
                    Affiliate Ops are added.
                  </p>
                </div>

                <div className="mt-5">
                  <BoundaryNote label="Decline this if">
                    You are still choosing a stream, or you will not install files into a repo this
                    month. The desk is only worth {formatCents(suitePriceCents)} to someone who will
                    run something on it.
                  </BoundaryNote>
                </div>

                <div className={styles.decision}>
                  <button
                    type="button"
                    onClick={() => updateState(decideOto1(state, 'accepted'))}
                    aria-pressed={state.oto1Decision === 'accepted'}
                    className="btn-solid"
                  >
                    {state.oto1Decision === 'accepted'
                      ? 'Suite added, $147'
                      : 'Add the suite, $147'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState(decideOto1(state, 'declined'))}
                    aria-pressed={state.oto1Decision === 'declined'}
                    className="btn-quiet"
                  >
                    Continue without the suite
                  </button>
                </div>
                <p className={`${styles.paperMeta} mt-3`}>
                  The playbook is a complete product on its own. Nothing is charged, whichever way
                  you decide.
                </p>
              </DocumentFrame>
            </div>
          ) : null}

          {showDownsell && downsellItem ? (
            <div className={styles.paper}>
              <DocumentFrame tab="bundle / builder essentials" note="after decline">
                <p className={styles.paperKicker}>you said no to the suite</p>
                <p className={`${styles.paperSub} mt-2`}>
                  That is a real answer, and a common one at this stage, because the desk and
                  the governance packs sit unopened for a month while you are still choosing.
                </p>
                <h2
                  ref={downsellHeadingRef}
                  tabIndex={-1}
                  className={`${styles.paperTitle} ${styles.focusTarget}`}
                >
                  Two pieces instead of five
                </h2>
                <div className={styles.paperPrice}>
                  <span className={styles.paperAmount}>{formatCents(downsellItem.priceCents)}</span>
                  <span className={styles.paperAmountNote}>
                    one payment; $86 if bought separately
                  </span>
                </div>
                <p className={styles.paperSub}>
                  Builder Essentials is the playbook plus Claims Guard. Nothing else in the box,
                  nothing else to ignore.
                </p>
                <p className={`${styles.paperSub} mt-2`}>
                  Claims Guard is the five-gate pre-publish audit: regulated claims, dated citations,
                  brand voice, the tells that make copy read as machine-written, and page structure.
                  It runs before anything goes public with your name on it.
                </p>

                <ul className={`${styles.paperList} mt-4`}>
                  {DOWNSELL_POINTS.map((line, index) => (
                    <li key={line}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.paperRule}>
                  <p className={styles.paperSub}>
                    <strong>This is not the suite at a lower price.</strong> Four products left the
                    bundle, and the work they do left with them. What remains is what the work needs
                    first: the map, and one gate in front of publishing.
                  </p>
                </div>

                <div className={styles.decision}>
                  <button
                    type="button"
                    onClick={() => updateState(decideDownsell(state, 'accepted'))}
                    aria-pressed={state.downsellDecision === 'accepted'}
                    className="btn-solid"
                  >
                    {state.downsellDecision === 'accepted'
                      ? 'Builder Essentials added, $79'
                      : 'Add Builder Essentials, $79'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState(decideDownsell(state, 'declined'))}
                    aria-pressed={state.downsellDecision === 'declined'}
                    className="btn-quiet"
                  >
                    Continue with just the playbook
                  </button>
                </div>
                <p className={`${styles.paperMeta} mt-3`}>
                  One payment. A 30-day refund through the merchant. The monthly briefing is a
                  separate choice below, and it is off unless you tick it.
                </p>
              </DocumentFrame>
            </div>
          ) : null}

          {continuityItem ? (
            <section className={styles.panel} aria-labelledby="continuity-title">
              <div className={styles.panelTop}>
                <div>
                  <p className={styles.panelMark}>
                    <span>monthly</span>
                    <i aria-hidden="true" />
                    <span>after the bundle decision</span>
                  </p>
                  <h2 id="continuity-title" className={styles.panelTitle}>
                    What changed in your tool stack this month
                  </h2>
                  <p className={`${styles.panelBody} mt-2`}>
                    A dated briefing on partner terms, commission rates, and comparison niches, with a
                    source URL on every line.
                  </p>
                </div>
                <label className={styles.control}>
                  <input
                    type="checkbox"
                    checked={state.includeContinuity}
                    onChange={(event) => updateState(toggleContinuity(state, event.target.checked))}
                  />
                  <span className={styles.controlText}>
                    <span className={styles.controlPrice}>{continuityPriceLabel}</span>
                    <span className={styles.controlState}>
                      {state.includeContinuity
                        ? 'Added, in the monthly total'
                        : 'Add the briefing, off by default'}
                    </span>
                  </span>
                </label>
              </div>

              <ul className={styles.panelList}>
                {CONTINUITY_ITEMS.map((line, index) => (
                  <li key={line}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <p className={styles.panelNote}>
                When checkout opens: your first brief lands within 30 days of joining, and if it does
                not, that month is refunded. Cancel in one click in the merchant portal, with no email
                required and no retention call. Every issue you paid for stays yours. Nothing is
                subscribed or charged in this preview.
              </p>
              <BoundaryNote label="Not for you if">
                You have not published a comparison page yet. The brief tracks drift in programs you
                are already running, and there is nothing to drift until one is live.
              </BoundaryNote>
            </section>
          ) : null}

          {sprintItem ? (
            <section className={styles.scope} aria-labelledby="scope-title">
              <p className={styles.scopeMark}>
                <span>scoped work / not part of this order</span>
              </p>
              <h2 id="scope-title" className={styles.scopeTitle}>
                {sprintItem.name}
              </h2>
              <p className={styles.scopeBody}>
                {sprintItem.tagline} A written scope comes first, and the sprint is capped at two a
                month. No price is added to this order.
              </p>
              <label className={`${styles.control} ${styles.scopeControl}`}>
                <input
                  type="checkbox"
                  checked={state.sprintInterest}
                  onChange={(event) => updateState(setSprintInterest(state, event.target.checked))}
                />
                <span className={styles.controlText}>
                  <span className={styles.controlPrice}>Scoped proposal</span>
                  <span className={styles.controlState}>
                    {state.sprintInterest
                      ? 'Flagged for a scope conversation'
                      : 'Flag interest, no charge'}
                  </span>
                </span>
              </label>
              <p className={styles.panelNote}>
                This flag is recorded in this browser only. It adds no line item and no price. When
                the sprint opens, the interest you marked here is where the conversation starts. The
                receipt keeps it outside both totals.
              </p>
            </section>
          ) : null}
        </div>

        <aside className={styles.summary} aria-label="Final docket">
          <div className={styles.summaryHead}>
            <div>
              <p className="dos-meta">preview order</p>
              <h2>Final docket</h2>
            </div>
            <StatusTag state="closed">checkout not connected</StatusTag>
          </div>
          <OrderReceipt
            summary={summary}
            showMonthly
            sprintInterest={state.sprintInterest}
          />
          <button
            type="button"
            onClick={() => handleContinueToFulfillment('funnel-upgrade-docket')}
            className={`btn-solid ${styles.summaryAction}`}
          >
            Continue to delivery
          </button>
          <p className="dos-meta">
            One payment for the one-time items. The briefing renews monthly until you cancel.
          </p>
          <BoundaryNote label="No payment recorded">
            Checkout is not connected. This preview is stored in this browser and nothing is sent to
            a payment provider.
          </BoundaryNote>
        </aside>
      </div>

      <BottomOrderBar
        oneTime={summary.formattedOneTimeSubtotal}
        monthly={summary.monthlyRecurringCents > 0 ? formatCents(summary.monthlyRecurringCents) : null}
        actionLabel="Continue to delivery"
        onAction={() => handleContinueToFulfillment('funnel-upgrade-bar')}
      />
    </div>
  )
}



