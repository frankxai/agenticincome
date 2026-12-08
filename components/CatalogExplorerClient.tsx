'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  FUNNEL_CATALOG_UPDATED_AT,
  getFunnelCatalog,
  getFunnelItem,
  type FunnelCatalogItem,
  type FunnelRole,
} from '@/lib/funnel-catalog'
import { createDefaultFunnelState, encodeFunnelState } from '@/lib/checkout-adapter'
import { ArtifactPlate } from './funnel/ArtifactPlate'
import { StatusTag } from './funnel/StatusTag'
import styles from './funnel/dossier.module.css'

const CORE_ID = 'agentic-income-secrets'

type StreamKey = 'free' | 'core' | 'packs' | 'suites' | 'scoped'
type StatusKey = 'built' | 'proposed'
type PriceKey = 'free' | 'once' | 'monthly'

const STREAM_OPTIONS: readonly { value: StreamKey; label: string }[] = [
  { value: 'free', label: 'Free routes' },
  { value: 'core', label: 'Core offer' },
  { value: 'packs', label: 'Packs and desks' },
  { value: 'suites', label: 'Suites and monthly' },
  { value: 'scoped', label: 'Scoped work' },
]

const STREAM_LABEL: Record<StreamKey, string> = {
  free: 'Free route',
  core: 'Core offer',
  packs: 'Pack or desk',
  suites: 'Suite or monthly',
  scoped: 'Scoped work',
}

const ROLE_LABEL: Record<FunnelRole, string> = {
  lead_magnet: 'free route',
  core_offer: 'core offer',
  order_bump: 'order bump',
  skill_addon: 'skill pack',
  oto_upsell: 'bundle',
  oto_downsell: 'bundle',
  continuity: 'monthly',
  apex_service: 'scoped work',
}

type Filters = {
  q: string
  stream: StreamKey | ''
  status: StatusKey | ''
  price: PriceKey | ''
}

const EMPTY_FILTERS: Filters = { q: '', stream: '', status: '', price: '' }

function streamKeyOf(item: FunnelCatalogItem): StreamKey {
  switch (item.valueLadderTier) {
    case 0:
      return 'free'
    case 1:
      return 'core'
    case 2:
      return 'packs'
    case 3:
      return 'suites'
    default:
      return 'scoped'
  }
}

function statusKeyOf(item: FunnelCatalogItem): StatusKey {
  return item.assetStatus === 'existing_built' ? 'built' : 'proposed'
}

function priceKeyOf(item: FunnelCatalogItem): PriceKey {
  if (item.priceCents === 0) return 'free'
  return item.interval === 'month' ? 'monthly' : 'once'
}

function parseFilters(params: { get: (key: string) => string | null }): Filters {
  const stream = params.get('stream')
  const status = params.get('status')
  const price = params.get('price')
  return {
    q: params.get('q') ?? '',
    stream: STREAM_OPTIONS.some((option) => option.value === stream) ? (stream as StreamKey) : '',
    status: status === 'built' || status === 'proposed' ? status : '',
    price: price === 'free' || price === 'once' || price === 'monthly' ? price : '',
  }
}

function filterHref(filters: Filters) {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.stream) params.set('stream', filters.stream)
  if (filters.status) params.set('status', filters.status)
  if (filters.price) params.set('price', filters.price)
  const query = params.toString()
  return query ? `/catalog?${query}` : '/catalog'
}

function actionFor(item: FunnelCatalogItem): { href: string; label: string } | null {
  if (item.id === 'starter-kit') {
    return { href: '/delivery/starter-kit', label: 'Open the starter kit' }
  }
  if (item.id === CORE_ID) {
    return { href: '/funnel', label: 'Open the offer' }
  }
  if (item.funnelRole === 'oto_upsell' || item.funnelRole === 'oto_downsell') {
    return { href: '/funnel/upgrade', label: 'Inspect the bundle' }
  }
  if (item.provenance.existingOfferSlug) {
    return { href: `/offers/${item.provenance.existingOfferSlug}`, label: 'Inspect the offer' }
  }
  return null
}

function RowList({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.catList}>
      {items.map((item) => (
        <li key={item}>
          <span aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function CatalogExplorerClient() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState<Filters>(() => parseFilters(searchParams))
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set<string>())
  const didMount = useRef(false)

  const searchId = useId()
  const streamId = useId()
  const statusId = useId()
  const priceId = useId()

  const allItems = getFunnelCatalog()

  const counts = useMemo(() => {
    const byStream: Record<StreamKey, number> = { free: 0, core: 0, packs: 0, suites: 0, scoped: 0 }
    for (const item of allItems) byStream[streamKeyOf(item)] += 1
    return byStream
  }, [allItems])

  const visibleItems = useMemo(() => {
    const query = filters.q.trim().toLowerCase()
    return allItems.filter((item) => {
      if (filters.stream && streamKeyOf(item) !== filters.stream) return false
      if (filters.status && statusKeyOf(item) !== filters.status) return false
      if (filters.price && priceKeyOf(item) !== filters.price) return false
      if (!query) return true
      const haystack = [
        item.id,
        item.name,
        item.tagline,
        item.fitSummary,
        item.provenance.repo,
        ...item.deliverables,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [allItems, filters])

  const activeFilterCount =
    (filters.q.trim() ? 1 : 0) +
    (filters.stream ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.price ? 1 : 0)

  const selectedIds = useMemo(() => [...selected], [selected])
  const orderToken = useMemo(
    () => (selectedIds.length > 0 ? encodeFunnelState(createDefaultFunnelState(selectedIds)) : ''),
    [selectedIds],
  )
  const barVisible = selectedIds.length > 0

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true
      return
    }
    window.history.replaceState(null, '', filterHref(filters))
  }, [filters])

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!barVisible) return
    const previous = document.body.style.paddingBottom
    document.body.style.paddingBottom = 'calc(104px + env(safe-area-inset-bottom))'
    return () => {
      document.body.style.paddingBottom = previous
    }
  }, [barVisible])

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  function toggleSelected(id: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className={styles.catalogShell}>
      <section className="dos-hero" aria-labelledby="catalog-title">
        <div className="dos-hero-copy">
          <p className="dos-product-line">
            Offer index
            <span>/ every artifact, updated {FUNNEL_CATALOG_UPDATED_AT}</span>
          </p>
          <h1 id="catalog-title" className="dos-hero-title">
            Inspect the artifact before you add it
          </h1>
          <p className="dos-lede">
            {allItems.length} artifacts on one ladder, from two free routes to a scoped sprint. Each
            row says who it is for, what is inside, and what it costs before any button adds it to
            the order.
          </p>
          <div className="dos-actions">
            <Link href="/funnel" className="btn-solid">
              Build a preview order
            </Link>
            <Link href="/secrets" className="btn-quiet">
              Read the six streams
            </Link>
            <Link href="/funnel/upgrade" className="btn-text btn-hero-tertiary">
              See the optional bundle
            </Link>
          </div>
          <p className="dos-meta">
            Checkout is not connected. A preview order records a selection in this browser and no
            card is charged.
          </p>
        </div>

        <div>
          <p className="dos-meta">the ladder, five rungs</p>
          <ol className={`${styles.clockList} mt-3`}>
            {STREAM_OPTIONS.map((option, index) => (
              <li key={option.value} className={styles.clockItem}>
                <span className={styles.clockNum}>{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{option.label}</strong> {counts[option.value]}{' '}
                  {counts[option.value] === 1 ? 'artifact' : 'artifacts'}
                </span>
              </li>
            ))}
          </ol>
          <p className="dos-meta mt-4">
            Sorted by rung, not by price. The two free routes stay inside the ledger; there is no
            separate free section to scroll past.
          </p>
        </div>
      </section>

      <details
        className={styles.filters}
        open={isDesktop || filtersOpen}
        onToggle={(event) => {
          if (!isDesktop) setFiltersOpen(event.currentTarget.open)
        }}
      >
        <summary className={styles.filtersHead}>
          <span>
            Filters{' '}
            {activeFilterCount > 0 ? (
              <span className={styles.filtersActive}>{activeFilterCount} on</span>
            ) : null}
          </span>
        </summary>

        <div className={styles.filterGrid}>
          <div className={styles.filterField}>
            <label className={styles.filterLabel} htmlFor={searchId}>
              Search
            </label>
            <input
              id={searchId}
              type="search"
              className={styles.filterInput}
              placeholder="Name, deliverable or repository"
              value={filters.q}
              onChange={(event) => update('q', event.target.value)}
            />
          </div>

          <div className={styles.filterField}>
            <label className={styles.filterLabel} htmlFor={streamId}>
              Stream
            </label>
            <select
              id={streamId}
              className={styles.filterSelect}
              value={filters.stream}
              onChange={(event) => update('stream', event.target.value as StreamKey | '')}
            >
              <option value="">All rungs</option>
              {STREAM_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label className={styles.filterLabel} htmlFor={statusId}>
              Status
            </label>
            <select
              id={statusId}
              className={styles.filterSelect}
              value={filters.status}
              onChange={(event) => update('status', event.target.value as StatusKey | '')}
            >
              <option value="">Built and proposed</option>
              <option value="built">Built and inspectable</option>
              <option value="proposed">Proposed next build</option>
            </select>
          </div>

          <div className={styles.filterField}>
            <label className={styles.filterLabel} htmlFor={priceId}>
              Price
            </label>
            <select
              id={priceId}
              className={styles.filterSelect}
              value={filters.price}
              onChange={(event) => update('price', event.target.value as PriceKey | '')}
            >
              <option value="">Any interval</option>
              <option value="free">Free</option>
              <option value="once">One-time</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        <p className={styles.filterNote}>
          Stream here means the rung of the ladder, not one of the six income streams in the
          playbook. The filters live in the address bar, so a filtered view can be sent to someone
          else.
        </p>
      </details>

      <div className={styles.catResultLine}>
        <span aria-live="polite">
          {visibleItems.length} of {allItems.length} artifacts
          {activeFilterCount > 0 ? ` / ${activeFilterCount} filters on` : ' / no filters'}
        </span>
        <span>
          {activeFilterCount > 0 ? (
            <button type="button" onClick={clearFilters} className={styles.catActionLink}>
              Reset the view
            </button>
          ) : (
            <span className={styles.catHeadNote}>sorted by rung</span>
          )}
        </span>
      </div>

      {visibleItems.length > 0 ? (
        <>
          <div className={styles.catHead} aria-hidden="true">
            <span>artifact</span>
            <span>stream</span>
            <span>status</span>
            <span>price</span>
            <span>action</span>
          </div>
          <ul className={styles.catLedger} aria-label="Artifact index">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id
              const detailId = `artifact-${item.id}`
              const action = actionFor(item)
              const selectable = item.funnelRole === 'skill_addon'
              const isSelected = selected.has(item.id)
              const statusLabel =
                item.assetStatus === 'existing_built' ? 'built and inspectable' : 'proposed, not built'
              const includedItems = (item.includedItemIds ?? [])
                .map((id) => getFunnelItem(id))
                .filter((entry): entry is FunnelCatalogItem => Boolean(entry))
              const parents = allItems.filter((entry) => entry.includedItemIds?.includes(item.id))

              return (
                <li key={item.id} className={styles.catItem}>
                  <div className={styles.catRow}>
                    <div className={styles.catMain}>
                      <h2 className={styles.catName}>{item.name}</h2>
                      <span className={styles.catJob}>{item.fitSummary}</span>
                    </div>

                    <span className={styles.catCell}>
                      <span className={styles.catLabel}>Stream</span>
                      {STREAM_LABEL[streamKeyOf(item)]}
                    </span>

                    <span className={styles.catCell}>
                      <span className={styles.catLabel}>Status</span>
                      <StatusTag
                        state={item.assetStatus === 'existing_built' ? 'specimen' : 'proposed'}
                      >
                        {item.assetStatus === 'existing_built' ? 'built' : 'proposed'}
                      </StatusTag>
                    </span>

                    <span className={`${styles.catCell} ${styles.isPrice}`}>
                      <span className={styles.catLabel}>Price</span>
                      {item.priceLabel}
                    </span>

                    <div className={styles.catActions}>
                      <button
                        type="button"
                        className={styles.catToggle}
                        aria-expanded={isOpen}
                        aria-controls={detailId}
                        aria-label={`${isOpen ? 'Close' : 'Inspect'} ${item.name}`}
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                      >
                        {isOpen ? 'Close' : 'Inspect'}
                      </button>
                      {selectable ? (
                        <button
                          type="button"
                          className={styles.catSelect}
                          aria-pressed={isSelected}
                          aria-label={`${isSelected ? 'Held' : 'Hold'} ${item.name} in the preview order`}
                          onClick={() => toggleSelected(item.id)}
                        >
                          {isSelected ? 'Held' : 'Hold'}
                        </button>
                      ) : action ? (
                        <Link href={action.href} className={styles.catActionLink}>
                          {action.label}
                        </Link>
                      ) : null}
                    </div>
                  </div>

                  <div id={detailId}>
                    {isOpen ? (
                      <div className={styles.catDetail}>
                        <div className={styles.catDetailBlock}>
                          <h3 className={styles.catBlockHead}>what is inside</h3>
                          <div className={styles.catBlock}>
                            <RowList items={item.deliverables} />
                          </div>

                          <div className={styles.catBlock}>
                            <h3 className={styles.catBlockHead}>fit and skip</h3>
                            <p className={styles.catPair}>
                              <strong>Fits: </strong>
                              {item.fitSummary}
                            </p>
                            <p className={styles.catPair}>
                              <strong>Skip if: </strong>
                              {item.skipIf}
                            </p>
                          </div>

                          {includedItems.length > 0 || parents.length > 0 ? (
                            <div className={styles.catBlock}>
                              <h3 className={styles.catBlockHead}>where it sits with the others</h3>
                              {includedItems.length > 0 ? (
                                <>
                                  <p className={styles.catPair}>
                                    <strong>This bundle includes:</strong>
                                  </p>
                                  <ul className={styles.catRelList}>
                                    {includedItems.map((child) => (
                                      <li key={child.id}>
                                        <span className={styles.catRelName}>{child.name}</span>{' '}
                                        <span className={styles.catRelPrice}>
                                          {child.priceLabel} on its own
                                        </span>
                                        <br />
                                        Held at $0 in the preview while the bundle is selected.
                                      </li>
                                    ))}
                                  </ul>
                                </>
                              ) : null}
                              {parents.length > 0 ? (
                                <>
                                  <p className={styles.catPair}>
                                    <strong>Also inside:</strong>
                                  </p>
                                  <ul className={styles.catRelList}>
                                    {parents.map((parent) => (
                                      <li key={parent.id}>
                                        <span className={styles.catRelName}>{parent.name}</span>{' '}
                                        <span className={styles.catRelPrice}>
                                          {parent.priceLabel}
                                        </span>
                                        <br />
                                        Hold the standalone or the bundle, not both. The preview
                                        keeps this line once and removes the duplicate.
                                      </li>
                                    ))}
                                  </ul>
                                </>
                              ) : null}
                            </div>
                          ) : null}

                          <div className={styles.catBlock}>
                            <h3 className={styles.catBlockHead}>provenance</h3>
                            <div className={styles.catProvenance}>
                              <span>
                                <b>Repository:</b> {item.provenance.repo}
                              </span>
                              <span>
                                <b>Artifact:</b> {item.provenance.localPath}
                              </span>
                              <span>
                                <b>Catalogue id:</b>{' '}
                                {item.provenance.catalogProductId ?? 'not listed, proposed in-app'}
                              </span>
                              {item.skillPackage ? (
                                <span>
                                  <b>Install target:</b> {item.skillPackage.installTarget}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <ArtifactPlate
                          tab={`${item.id}.md`}
                          note={item.assetStatus === 'existing_built' ? 'built' : 'proposed'}
                          kicker={`rung ${item.valueLadderTier} / ${ROLE_LABEL[item.funnelRole]}`}
                          title={item.name}
                          sub={item.tagline}
                          rows={[
                            { label: 'status', value: statusLabel },
                            { label: 'price', value: item.priceLabel },
                            { label: 'stream', value: STREAM_LABEL[streamKeyOf(item)] },
                            { label: 'repo', value: item.provenance.repo },
                          ]}
                          footLeft={statusLabel}
                          footRight={item.priceLabel}
                        />
                      </div>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <div className={styles.catEmpty}>
          <p>No artifact matches those filters. Nothing is hidden behind a rung label.</p>
          <button type="button" onClick={clearFilters} className={styles.catEmptyAction}>
            Reset the view
          </button>
        </div>
      )}

      {barVisible ? (
        <div className={styles.selectBar} role="group" aria-label="Preview order selection">
          <div className={styles.selectBarText}>
            <span className={styles.selectBarCount} aria-live="polite">
              {selectedIds.length} skill pack{selectedIds.length === 1 ? '' : 's'} held
            </span>
            <span className={styles.selectBarNote}>
              Nothing is charged. The order opens with these already held.
            </span>
          </div>
          <div className={styles.selectBarActions}>
            <button
              type="button"
              className={styles.selectBarClear}
              onClick={() => setSelected(new Set<string>())}
            >
              Clear
            </button>
            <Link
              href={`/funnel?order=${encodeURIComponent(orderToken)}`}
              className={styles.selectBarAction}
            >
              Build a preview order
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
