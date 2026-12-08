'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { getFunnelItem, getSkillAddons, type FunnelCatalogItem } from '@/lib/funnel-catalog'
import {
  applyOrderBump,
  computeOrderSummary,
  createDefaultFunnelState,
  decodeFunnelState,
  encodeFunnelState,
  toggleAddon,
  type FunnelOrderState,
} from '@/lib/checkout-adapter'
import { trackClientEvent } from '@/lib/client-analytics'
import { BottomOrderBar } from './funnel/BottomOrderBar'
import { BoundaryNote } from './funnel/BoundaryNote'
import { DocumentFrame } from './funnel/DocumentFrame'
import { FunnelSection } from './funnel/FunnelSection'
import { OrderReceipt } from './funnel/OrderReceipt'
import { StatusTag } from './funnel/StatusTag'
import {
  fitFor,
  OTHER_ASSET_IDS,
  OTHER_ASSET_NOTE,
  STREAM_CHOICES,
  type StreamKey,
} from './funnel/addon-streams'
import styles from './funnel/dossier.module.css'

const STORAGE_KEY = 'agenticincome_funnel_order_v1'
const STORAGE_EVENT = 'agenticincome-funnel-storage'

const BUMP_BULLETS = [
  'A weighted scoring rubric across all six streams: time budget, proof assets, trust surface, maintenance floor. Weights printed, not implied.',
  'A day-by-day 14-day sprint checklist, from problem selection to a live offer review, with the stop criteria on the page.',
  'A pre-launch signoff sheet for pricing, disclosures, and rollback, so the gate is a form you fill in rather than a feeling.',
] as const

const PLAYBOOK_INCLUDES = [
  'Six chapters, each with five workflow steps and four gate checks.',
  'Web reader with a dated revision line, no separate charge.',
  'Markdown and JSON bundle, so the work leaves the browser.',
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
    // Ignore storage unavailability in restricted browser contexts.
  }
}

function AssetStamp({ item }: { item: FunnelCatalogItem }) {
  return item.assetStatus === 'existing_built' ? (
    <StatusTag state="specimen">built</StatusTag>
  ) : (
    <StatusTag state="proposed">proposed</StatusTag>
  )
}

function AddonRow({
  item,
  selected,
  onToggle,
}: {
  item: FunnelCatalogItem
  selected: boolean
  onToggle: () => void
}) {
  return (
    <li className={styles.addonRow}>
      <div className={styles.addonBody}>
        <div className={styles.addonMeta}>
          <AssetStamp item={item} />
          <span className={styles.addonPrice}>{item.priceLabel}</span>
        </div>
        <h4 className={styles.addonName}>{item.name}</h4>
        <p className={styles.addonFit}>{fitFor(item.id)}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`${selected ? 'Remove' : 'Add'} ${item.name}`}
        className={styles.addonAction}
      >
        {selected ? 'Remove' : `Add ${item.priceLabel}`}
      </button>
    </li>
  )
}

export function FunnelFlowClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [overrideState, setOverrideState] = useState<FunnelOrderState | null>(null)
  const [stream, setStream] = useState<StreamKey>('services')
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
  const addons = useMemo(() => getSkillAddons(), [])
  const addonMap = useMemo(() => new Map(addons.map((item) => [item.id, item])), [addons])
  const otherAssets = OTHER_ASSET_IDS.map((id) => getFunnelItem(id)).filter(
    (item): item is FunnelCatalogItem => Boolean(item),
  )

  const choice = STREAM_CHOICES.find((item) => item.id === stream) ?? STREAM_CHOICES[0]
  const shortlist = choice.addonIds
    .map((id) => addonMap.get(id))
    .filter((item): item is FunnelCatalogItem => Boolean(item))
  const shortlistIds = new Set(shortlist.map((item) => item.id))
  const rest = addons.filter((item) => !shortlistIds.has(item.id))
  const selectedCount = state.addonIds.length
  const allSelected = selectedCount === addons.length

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
      source: 'funnel-preview-order',
    })
    router.push(`/funnel/upgrade?order=${encodeURIComponent(token)}`)
  }

  return (
    <>
      <FunnelSection
        id="docket"
        marker="iii"
        markerLabel="the order docket"
        title="Choose the base, then the pieces."
        lede="The playbook is the base. The workbook and the skill packs are optional. Every price below is the catalogue price, and the receipt never prints a total you cannot itemise."
      >
        <div className={styles.orderGrid}>
          <div className={styles.paper}>
            <DocumentFrame tab="order docket / one payment" note="preview">
              <div className={styles.paperHeadRow}>
                <p className={styles.paperKicker}>the playbook / the base of the order</p>
                <StatusTag state="proposed">proposed build</StatusTag>
              </div>
              <h3 className={styles.paperTitle}>
                {coreItem?.name ?? 'Agentic Income Secrets: 6-Stream Playbook'}
              </h3>
              <div className={styles.paperPrice}>
                <span className={styles.paperAmount}>{coreItem?.priceLabel ?? '$47'}</span>
                <span className={styles.paperAmountNote}>one payment, no subscription</span>
              </div>
              <p className={styles.paperSub}>
                Six chapters. Thirty workflow steps. Twenty-four gate checks. A web reader and a
                Markdown plus JSON bundle. Written for builders who already have an agent setup and
                need the commercial layer.
              </p>
              <ul className={styles.paperList}>
                {PLAYBOOK_INCLUDES.map((line, index) => (
                  <li key={line}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {bumpItem ? (
                <label className={styles.bump}>
                  <input
                    type="checkbox"
                    checked={state.includeOrderBump}
                    onChange={(event) => updateState(applyOrderBump(state, event.target.checked))}
                  />
                  <span className={styles.bumpTitle}>Add the first-dollar sprint workbook</span>
                  <span className={styles.bumpPrice}>+{bumpItem.priceLabel}</span>
                  <span className={styles.bumpBody}>
                    <p>{bumpItem.tagline}</p>
                    <ul className={styles.bumpBullets}>
                      {BUMP_BULLETS.map((bullet) => (
                        <li key={bullet}>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2.5">
                      $17 once. It does not add a stream. It removes the week you would spend
                      deciding which one. Both files ship together with the first edition, and the
                      workbook is its own file, not a chapter inside the book.
                    </p>
                  </span>
                </label>
              ) : null}

              <div className={styles.pickerHead}>
                <div>
                  <p className={styles.paperKicker}>add skill packs / choose your stream first</p>
                  <p className={`${styles.paperSub} mt-1`}>
                    Pick the stream you are building this month. The shortlist stays at three packs
                    or fewer; the rest are one disclosure away.
                  </p>
                </div>
                <p className={styles.paperMeta}>
                  {selectedCount} of {addons.length} packs selected
                </p>
              </div>

              <div className={styles.picker} role="group" aria-label="Choose the stream you are building first">
                {STREAM_CHOICES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.streamBtn}
                    aria-pressed={stream === item.id}
                    onClick={() => setStream(item.id)}
                  >
                    <b>{item.number}</b>
                    {item.chip}
                  </button>
                ))}
              </div>

              <p className={styles.paperMeta} role="status" aria-live="polite">
                Stream {choice.number}, {choice.label}. {shortlist.length}{' '}
                {shortlist.length === 1 ? 'pack fits' : 'packs fit'}. {choice.note}
              </p>

              <div className={styles.paperRule}>
                <div className={styles.paperHeadRow}>
                  <p className={styles.paperKicker}>matched to stream {choice.number}</p>
                  <p className={styles.paperMeta}>built or proposed, stamped per row</p>
                </div>
                <ul className={styles.addonList}>
                  {shortlist.map((item) => (
                    <AddonRow
                      key={item.id}
                      item={item}
                      selected={state.addonIds.includes(item.id)}
                      onToggle={() => updateState(toggleAddon(state, item.id))}
                    />
                  ))}
                </ul>
                {allSelected ? (
                  <p className={`${styles.paperMeta} mt-3`}>
                    All nine packs are selected. The shortlist shows the ones that fit this stream;
                    the rest stay under Browse all add-ons.
                  </p>
                ) : null}

                {rest.length > 0 ? (
                  <details className={styles.more}>
                    <summary>Browse all add-ons ({rest.length} more)</summary>
                    <p className={`${styles.paperMeta} ${styles.moreIntro}`}>
                      Every pack stays available. None of them is required for the playbook to work.
                    </p>
                    <ul className={`${styles.addonList} ${styles.addonListTight}`}>
                      {rest.map((item) => (
                        <AddonRow
                          key={item.id}
                          item={item}
                          selected={state.addonIds.includes(item.id)}
                          onToggle={() => updateState(toggleAddon(state, item.id))}
                        />
                      ))}
                    </ul>
                  </details>
                ) : null}
              </div>

              <div className={styles.otherGroup}>
                <div className={styles.otherHead}>
                  <p className={styles.paperKicker}>other assets</p>
                  <p className={styles.paperMeta}>not part of this order</p>
                </div>
                <p className={`${styles.paperMeta} mt-1`}>
                  Listed for inspection. None of these change the total on the receipt.
                </p>
                <ul className={styles.otherList}>
                  {otherAssets.map((item) => (
                    <li key={item.id} className={styles.otherRow}>
                      <div>
                        <span className={styles.otherName}>{item.name}</span>
                        <span className={styles.otherNote}>
                          {OTHER_ASSET_NOTE[item.id] ?? item.tagline}
                        </span>
                        <Link href="/catalog" className={styles.otherLink}>
                          View in catalog
                        </Link>
                      </div>
                      <span className={styles.addonPrice}>{item.priceLabel}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </DocumentFrame>
          </div>

          <aside className={styles.summary} aria-label="Order summary">
            <div className={styles.summaryHead}>
              <div>
                <p className="dos-meta">preview order</p>
                <h3>Your selection</h3>
              </div>
              <StatusTag state="closed">checkout not connected</StatusTag>
            </div>
            <OrderReceipt summary={summary} />
            <button
              type="button"
              onClick={handleLaunchUpgrade}
              className={`btn-solid ${styles.summaryAction}`}
            >
              Open the optional bundle
            </button>
            <p className="dos-meta">
              One payment. A 30-day refund through the merchant. No subscription.
            </p>
            <BoundaryNote label="No payment recorded">
              Checkout is not connected. No card is charged today. This page stores your choices in
              this browser; nothing is sent to a payment provider.
            </BoundaryNote>
          </aside>
        </div>
      </FunnelSection>

      <BottomOrderBar
        oneTime={summary.formattedOneTimeSubtotal}
        actionLabel="Open the optional bundle"
        onAction={handleLaunchUpgrade}
      />
    </>
  )
}



