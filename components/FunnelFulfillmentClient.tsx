'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { formatCents, getFunnelItem } from '@/lib/funnel-catalog'
import {
  buildCheckoutManifest,
  createDefaultFunnelState,
  decodeFunnelState,
  encodeFunnelState,
} from '@/lib/checkout-adapter'
import {
  PROPOSED_DELIVERABLE_SPECS,
  SECRETS_PLAYBOOK,
  renderSecretsMarkdown,
  type ProposedDeliverableId,
  type ProposedDeliverableSpec,
} from '@/lib/secrets-playbook'
import { trackClientEvent } from '@/lib/client-analytics'
import { BoundaryNote } from './funnel/BoundaryNote'
import { DocumentFrame } from './funnel/DocumentFrame'
import { FunnelRail } from './funnel/FunnelRail'
import { PlaybookReader } from './funnel/PlaybookReader'
import { StatusTag } from './funnel/StatusTag'
import styles from './funnel/dossier.module.css'

const STORAGE_KEY = 'agenticincome_funnel_order_v1'
const STORAGE_EVENT = 'agenticincome-funnel-storage'

const PROPOSED_SPEC_IDS: readonly ProposedDeliverableId[] = [
  'secrets-sprint-workbook',
  'mcp-monetization-skill-pack',
  'funnel-architecture-skill-pack',
]

const CORE_ID = 'agentic-income-secrets'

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

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function intervalNote(interval: 'month' | null) {
  return interval === 'month' ? 'per month' : 'one-time'
}

type ProposedEntry = {
  id: string
  title: string
  summary: string
  spec?: ProposedDeliverableSpec
}

function ProposedRow({ entry }: { entry: ProposedEntry }) {
  const spec = entry.spec

  return (
    <li className={styles.artifactRow}>
      <div className={styles.artifactTop}>
        <span className={styles.artifactName}>{entry.title}</span>
        <StatusTag state="proposed">ships with the first edition</StatusTag>
      </div>
      <p className={styles.artifactNote}>{entry.summary}</p>

      {spec ? (
        <>
          <p className={styles.artifactFacts}>
            <span>install target: {spec.installTarget}</span>
          </p>
          <details className={styles.more}>
            <summary>What is already written inside</summary>
            <div className={styles.artifactNote}>
              {spec.sections.map((section) => (
                <div key={section.heading} className="mt-3">
                  <p className="doc-cell-label">{section.heading}</p>
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className={`${styles.artifactNote} mt-1`}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              ))}
              {spec.checklists.map((checklist) => (
                <div key={checklist.title} className="mt-4">
                  <p className="doc-cell-label">{checklist.title}</p>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {checklist.items.map((item) => (
                      <li key={item} className="text-[0.88rem] leading-relaxed text-[#2f281f]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
          {spec.artifactTemplates.map((template) => (
            <details key={template.filename} className={styles.more}>
              <summary>Preview the worksheet: {template.filename}</summary>
              <pre className={styles.templateBlock}>
                <code>{template.content}</code>
              </pre>
            </details>
          ))}
        </>
      ) : null}
    </li>
  )
}

export function FunnelFulfillmentClient() {
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [copyState, setCopyState] = useState('')
  const trackedDelivery = useRef(false)

  const orderParam = searchParams.get('order')
  const state = useMemo(() => {
    if (orderParam) return decodeFunnelState(orderParam)
    if (storageToken) return decodeFunnelState(storageToken)
    return createDefaultFunnelState()
  }, [orderParam, storageToken])

  const token = useMemo(() => encodeFunnelState(state), [state])
  const manifest = useMemo(() => buildCheckoutManifest(state), [state])
  const summary = manifest.orderSummary

  const selectedLines = useMemo(
    () => summary.lineItems.filter((line) => line.supersededBy === null),
    [summary.lineItems],
  )
  const includedLines = useMemo(
    () => summary.lineItems.filter((line) => line.supersededBy !== null),
    [summary.lineItems],
  )
  const supersededCount = includedLines.length
  const monthlyActive = summary.monthlyRecurringCents > 0

  useEffect(() => {
    if (trackedDelivery.current) return
    trackedDelivery.current = true
    trackClientEvent('delivery_view', {
      offer:
        state.oto1Decision === 'accepted'
          ? 'secrets-operating-suite'
          : state.downsellDecision === 'accepted'
            ? 'secrets-builder-essentials'
            : 'agentic-income-secrets',
      source: 'funnel-fulfillment',
    })
  }, [state.downsellDecision, state.oto1Decision])

  const unlockedProposedSpecs = useMemo(() => {
    const unlockedSet = new Set(manifest.unlockedDeliverableIds)
    return PROPOSED_SPEC_IDS.filter((id) => unlockedSet.has(id)).map((id) => PROPOSED_DELIVERABLE_SPECS[id])
  }, [manifest.unlockedDeliverableIds])

  const unlockedExistingItems = useMemo(() => {
    return manifest.unlockedDeliverableIds
      .map((id) => getFunnelItem(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item && item.assetStatus === 'existing_built'))
  }, [manifest.unlockedDeliverableIds])

  const proposedEntries = useMemo<ProposedEntry[]>(() => {
    const entries: ProposedEntry[] = []
    const core = getFunnelItem(CORE_ID)
    if (core) {
      entries.push({
        id: core.id,
        title: core.name,
        summary:
          'Six chapters, the reader on this page, and a Markdown bundle generated from the same source. The printed edition is not shipped yet.',
      })
    }
    for (const spec of unlockedProposedSpecs) {
      entries.push({ id: spec.id, title: spec.title, summary: spec.summary, spec })
    }
    return entries
  }, [unlockedProposedSpecs])

  function handleDownloadMarkdown() {
    const summaryLines = [
      'Order state: preview only. No purchase or payment was recorded.',
      `One-time total: ${summary.formattedOneTimeSubtotal}`,
      `Monthly total: ${monthlyActive ? summary.formattedMonthlyRecurring : '$0, no subscription in this order'}`,
      ...selectedLines.map(
        (line) =>
          `Selected: ${line.name} (${formatCents(line.chargedCents, line.interval)}, ${intervalNote(line.interval)})`,
      ),
      ...includedLines.map((line) => `Included at no extra charge: ${line.name}`),
    ]
    const markdown = renderSecretsMarkdown({
      unlockedDeliverableIds: manifest.unlockedDeliverableIds,
      customerSummaryLines: [
        ...summaryLines,
        'Preview file: stream 01 in full. Chapters 02 to 06 ship with the paid edition.',
      ],
      chapterNumbers: ['01'],
    })
    triggerDownload('agentic-income-secrets-playbook.md', markdown, 'text/markdown;charset=utf-8')
  }

  function handleDownloadJson() {
    triggerDownload(
      'agentic-income-preview-order.json',
      JSON.stringify(manifest, null, 2),
      'application/json;charset=utf-8',
    )
  }

  function handleOpenReader() {
    const target = document.getElementById('reader-heading')
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    target.focus({ preventScroll: true })
  }

  async function handleCopyLink() {
    const url = `${window.location.origin}/funnel/fulfillment?order=${encodeURIComponent(token)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('Preview link copied. It carries the whole order.')
    } catch {
      setCopyState(`Copy this address from the bar: ${url}`)
    }
  }

  return (
    <div className={styles.shell}>
      <FunnelRail current={3} token={token} />

      <section className={styles.hero} aria-labelledby="delivery-title">
        <div className="dos-hero-copy">
          <p className="dos-product-line">
            Agentic Income Secrets
            <span>/ delivery, step 03</span>
          </p>
          <h1 id="delivery-title" className="dos-hero-title">
            Preview order prepared
          </h1>
          <p className="dos-lede">
            No purchase or payment was recorded. This page is the order you assembled, the files that
            exist today, and the reader for the rest.
          </p>
          <div className="dos-actions">
            <button type="button" onClick={handleOpenReader} className="btn-solid">
              Open the playbook reader
            </button>
            <button type="button" onClick={handleDownloadMarkdown} className="btn-quiet">
              Download the playbook (.md)
            </button>
            <button type="button" onClick={handleDownloadJson} className="btn-quiet">
              Download the order manifest (.json)
            </button>
          </div>
          <p className="dos-meta">
            The reader opens below. The Markdown is generated now from the same chapter source. The
            manifest is this preview order, not an invoice. Neither file asks for an email address or
            a password.
          </p>
          <BoundaryNote label="Nothing was paid">
            No card was charged and no checkout provider was called. The order lives in this browser
            and in the link that opened this page.
          </BoundaryNote>
        </div>

        <div>
          <p className="dos-meta">the order at a glance</p>
          <dl className={`${styles.receipt} mt-3`}>
            <div className={styles.receiptRow}>
              <dt>
                <span className={styles.receiptName}>Selected</span>
                <span className={styles.receiptNote}>lines that carry a price</span>
              </dt>
              <dd className={styles.receiptPrice}>{selectedLines.length}</dd>
            </div>
            <div className={styles.receiptRow}>
              <dt>
                <span className={styles.receiptName}>Included</span>
                <span className={styles.receiptNote}>
                  covered by a larger item, no separate line
                </span>
              </dt>
              <dd className={styles.receiptPrice}>{supersededCount}</dd>
            </div>
            <div className={styles.receiptRow}>
              <dt>
                <span className={styles.receiptName}>One-time total</span>
                <span className={styles.receiptNote}>catalogue prices, nothing collected</span>
              </dt>
              <dd className={styles.receiptPrice}>{summary.formattedOneTimeSubtotal}</dd>
            </div>
            <div className={styles.receiptRow}>
              <dt>
                <span className={styles.receiptName}>Monthly total</span>
                <span className={styles.receiptNote}>
                  {monthlyActive ? 'cancels in the merchant portal when checkout opens' : 'no subscription'}
                </span>
              </dt>
              <dd className={styles.receiptPrice}>
                {monthlyActive ? summary.formattedMonthlyRecurring : '$0'}
              </dd>
            </div>
          </dl>
          <p className="dos-meta mt-4">
            {supersededCount > 0
              ? 'A line marked included is held at $0 while the item above it is selected. Nothing is charged twice.'
              : 'Nothing in this order overlaps yet. If you add the suite later, the playbook line drops to $0.'}
          </p>
        </div>
      </section>

      <div className={styles.paper}>
        <DocumentFrame tab="delivery / preview order" note="not a receipt">
          <div className={styles.paperHeadRow}>
            <p className={styles.paperKicker}>order record / preview only</p>
            <StatusTag state="closed">no payment</StatusTag>
          </div>
          <h2 className={styles.paperTitle}>What this preview contains</h2>
          <p className={styles.paperSub}>
            Selected items, what arrives included with them, and the two totals kept apart. Nothing
            here is a receipt for money.
          </p>

          <div className={styles.compare}>
            <div className={styles.compareCell}>
              <span className={styles.compareLabel}>one-time total</span>
              <span className={styles.compareValue}>{summary.formattedOneTimeSubtotal}</span>
              <span className={styles.compareNote}>
                the sum of the one-time lines below, at catalogue prices
              </span>
            </div>
            <div className={styles.compareCell}>
              <span className={styles.compareLabel}>monthly total</span>
              <span className={styles.compareValue}>
                {monthlyActive ? summary.formattedMonthlyRecurring : '$0'}
              </span>
              <span className={styles.compareNote}>
                {monthlyActive
                  ? 'renews until cancelled in the merchant portal'
                  : 'no subscription in this order'}
              </span>
            </div>
          </div>

          <div className={styles.recordGroup}>
            <div className={styles.recordGroupHead}>
              <h3>Selected</h3>
              <span>{selectedLines.length} lines</span>
            </div>
            <ul className={styles.record} aria-label="Selected items">
              {selectedLines.map((line) => (
                <li key={line.id} className={styles.recordRow}>
                  <span>
                    <span className={styles.recordName}>{line.name}</span>
                    <span className={styles.recordNote}>
                      {intervalNote(line.interval)}
                      {line.assetStatus === 'existing_built'
                        ? ' / already built'
                        : ' / proposed edition'}
                    </span>
                  </span>
                  <span className={styles.recordPrice}>
                    {formatCents(line.chargedCents, line.interval)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {includedLines.length > 0 ? (
            <div className={styles.recordGroup}>
              <div className={styles.recordGroupHead}>
                <h3>Included, no separate line</h3>
                <span>{includedLines.length} lines held at $0</span>
              </div>
              <ul className={styles.record} aria-label="Included items">
                {includedLines.map((line) => (
                  <li
                    key={line.id}
                    className={styles.recordRow}
                    data-superseded="true"
                  >
                    <span>
                      <span className={styles.recordName}>{line.name}</span>
                      <span className={styles.recordNote}>
                        Included in {getFunnelItem(line.supersededBy ?? '')?.name ?? line.supersededBy}
                      </span>
                    </span>
                    <span className={styles.recordPrice}>$0</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {summary.bundleSavingsCents > 0 ? (
            <p className={`${styles.paperMeta} mt-3`}>
              Bundle arithmetic: {summary.formattedBundleSavings} less than the same items bought
              separately. This is subtraction from this site&apos;s own prices, not a value claim.
            </p>
          ) : null}

          <div className={styles.docDivider}>
            <span>what arrives with it</span>
            <i aria-hidden="true" />
          </div>

          {unlockedExistingItems.length > 0 ? (
            <section className={styles.artifactGroup} aria-labelledby="built-artifacts">
              <div className={styles.artifactGroupHead}>
                <h3 id="built-artifacts">Built and inspectable now</h3>
                <StatusTag state="specimen">built</StatusTag>
              </div>
              <ul className={styles.artifactList}>
                {unlockedExistingItems.map((item) => (
                  <li key={item.id} className={styles.artifactRow}>
                    <div className={styles.artifactTop}>
                      <span className={styles.artifactName}>{item.name}</span>
                      <span className={styles.artifactFacts}>
                        <span>{item.priceLabel}</span>
                      </span>
                    </div>
                    <p className={styles.artifactNote}>{item.tagline}</p>
                    <p className={styles.artifactFacts}>
                      <span>{item.provenance.repo}</span>
                      {item.skillPackage ? (
                        <span>install target: {item.skillPackage.installTarget}</span>
                      ) : null}
                    </p>
                    {item.provenance.existingOfferSlug ? (
                      <Link
                        href={`/offers/${item.provenance.existingOfferSlug}`}
                        className={styles.artifactLink}
                      >
                        Inspect the written offer
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {proposedEntries.length > 0 ? (
            <section className={styles.artifactGroup} aria-labelledby="proposed-artifacts">
              <div className={styles.artifactGroupHead}>
                <h3 id="proposed-artifacts">Written, ships with the first edition</h3>
                <StatusTag state="proposed">not a download today</StatusTag>
              </div>
              <ul className={styles.artifactList}>
                {proposedEntries.map((entry) => (
                  <ProposedRow key={entry.id} entry={entry} />
                ))}
              </ul>
            </section>
          ) : null}

          <p className={`${styles.paperMeta} mt-4`}>
            Proposed means the specification is written and the files are not built yet. The reader
            and the Markdown bundle are the two things you can use this minute.
          </p>

          <div className={styles.docDivider}>
            <span>change or keep this order</span>
            <i aria-hidden="true" />
          </div>

          <div className={styles.recover}>
            <Link href={`/funnel?order=${encodeURIComponent(token)}`} className="btn-quiet">
              Edit the order
            </Link>
            <button type="button" onClick={handleCopyLink} className={`btn-text ${styles.focusTarget}`}>
              Copy the preview link
            </button>
            {summary.sprintRequested ? (
              <Link
                href={`/offers/implementation-sprint?order=${encodeURIComponent(token)}`}
                className="btn-quiet"
              >
                Read the sprint scope
              </Link>
            ) : null}
          </div>
          <p className={styles.recoverState} aria-live="polite">
            {copyState}
          </p>
          <p className={styles.recoverNote}>
            Nothing was charged, so there is nothing to cancel or refund. The order is kept in this
            browser; the copied link rebuilds it later, on another device or after the tab closes.
            {summary.sprintRequested
              ? ' Sprint interest is a scope conversation only: it adds no line and no price.'
              : ''}
          </p>

          {state.includeOrderBump ? (
            <p className={`${styles.paperSub} mt-3`}>
              <strong>Holding the workbook?</strong> Open the scoring sheet first. It does the same job
              as the first step above, with the weights printed and a day-by-day grid under them. The
              workbook files ship with the first edition; nothing is charged in this preview.
            </p>
          ) : null}

          <div className={styles.docDivider}>
            <span>the playbook / six streams</span>
            <i aria-hidden="true" />
          </div>

          <div className={styles.paperHeadRow}>
            <div>
              <p className={styles.paperKicker}>reader / updated {SECRETS_PLAYBOOK.updatedAt}</p>
              <h2
                id="reader-heading"
                tabIndex={-1}
                className={styles.paperTitle}
              >
                Read stream 01, the sample
              </h2>
            </div>
            <StatusTag state="specimen">sample open</StatusTag>
          </div>
          <p className={styles.paperSub}>
            Stream 01 opens in full: the four fields, the five steps, labeled illustrative economics,
            three failure modes and four gate checks. Chapters 02 to 06 are listed and locked until
            the paid edition ships. The Markdown download carries stream 01 only.
          </p>

          <div className="mt-6">
            <PlaybookReader previewOnly />
          </div>

          <details className={styles.more}>
            <summary>Developer details</summary>
            <p className={`${styles.paperMeta} ${styles.moreIntro}`}>
              The adapter fields behind this page, kept out of the customer record. None of this is a
              decision you have to make.
            </p>
            <dl className={styles.devGrid}>
              <div className={styles.devRow}>
                <dt>provider status</dt>
                <dd>{manifest.providerStatus}</dd>
              </div>
              <div className={styles.devRow}>
                <dt>live charges executed</dt>
                <dd>{String(manifest.liveChargesExecuted)}</dd>
              </div>
              <div className={styles.devRow}>
                <dt>supported adapters</dt>
                <dd>{manifest.supportedProviders.join(', ')}</dd>
              </div>
              <div className={styles.devRow}>
                <dt>order built at</dt>
                <dd>{manifest.createdAtIso}</dd>
              </div>
              <div className={styles.devRow}>
                <dt>order token</dt>
                <dd>{token}</dd>
              </div>
              {manifest.polarCatalogBindings.map((binding) => (
                <div key={binding.itemId} className={styles.devRow}>
                  <dt>{binding.itemId}</dt>
                  <dd>
                    {binding.catalogProductId ?? 'no catalogue id'} / {binding.catalogGateStatus}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </DocumentFrame>
      </div>

      <section className={styles.panel} aria-labelledby="next-ten">
        <div className={styles.panelTop}>
          <div>
            <p className={styles.panelMark}>
              <span>the next ten minutes</span>
              <i aria-hidden="true" />
            </p>
            <h2 id="next-ten" className={styles.panelTitle}>
              Ten minutes, four steps, one sentence.
            </h2>
          </div>
        </div>
        <ol className={styles.panelList}>
          <li>
            <span>00</span>
            <span>
              Open stream 01 in the reader, not the chapters in order. It needs no audience to
              start, which is why it opens first.
            </span>
          </li>
          <li>
            <span>03</span>
            <span>
              Score all six streams against your real calendar with{' '}
              <Link href="/secrets#selection" className="text-accent underline underline-offset-2">
                the decision ledger
              </Link>
              . The highest score is your sprint, even if it is the dull one.
            </span>
          </li>
          <li>
            <span>06</span>
            <span>
              Read the winning chapter&apos;s four fields before its five steps. The human gate is
              the part a client pays for.
            </span>
          </li>
          <li>
            <span>10</span>
            <span>
              Write one sentence: who pays, for what, at what price. That sentence is your first
              offer.
            </span>
          </li>
        </ol>
        <p className={styles.panelNote}>
          No timer, no countdown. If the first step takes a week, take a week. Nothing on this page
          expires.
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="delivery-support">
        <div className={styles.panelTop}>
          <div>
            <p className={styles.panelMark}>
              <span>support / preview only</span>
              <i aria-hidden="true" />
            </p>
            <h2 id="delivery-support" className={styles.panelTitle}>
              If a file will not open, nothing is lost.
            </h2>
          </div>
        </div>
        <p className={styles.panelBody}>
          There is no receipt and no support inbox, because nothing was paid. Both downloads
          regenerate from this page, and the reader is already in the browser. If a file opens as raw
          text, right click and save instead.
        </p>
        <div className="dos-actions">
          <Link href="/funnel/upgrade" className="btn-quiet">
            Review the optional bundle
          </Link>
          <Link href="/catalog" className="btn-text">
            Inspect the whole catalogue
          </Link>
        </div>
      </section>
    </div>
  )
}

