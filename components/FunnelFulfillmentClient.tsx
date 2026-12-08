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
  type IncomeStreamId,
  type ProposedDeliverableId,
} from '@/lib/secrets-playbook'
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

const PROPOSED_SPEC_IDS: readonly ProposedDeliverableId[] = [
  'secrets-sprint-workbook',
  'mcp-monetization-skill-pack',
  'funnel-architecture-skill-pack',
]

export function FunnelFulfillmentClient() {
  const searchParams = useSearchParams()
  const storageToken = useSyncExternalStore(subscribeStorage, getStorageSnapshot, getServerSnapshot)
  const [activeStreamId, setActiveStreamId] = useState<IncomeStreamId>('services')
  const trackedDelivery = useRef(false)

  const orderParam = searchParams.get('order')
  const state = useMemo(() => {
    if (orderParam) return decodeFunnelState(orderParam)
    if (storageToken) return decodeFunnelState(storageToken)
    return createDefaultFunnelState()
  }, [orderParam, storageToken])

  const token = useMemo(() => encodeFunnelState(state), [state])
  const manifest = useMemo(() => buildCheckoutManifest(state), [state])
  const activeChapter = useMemo(
    () => SECRETS_PLAYBOOK.chapters.find((chapter) => chapter.id === activeStreamId) ?? SECRETS_PLAYBOOK.chapters[0],
    [activeStreamId],
  )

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

  function handleDownloadMarkdown() {
    const summaryLines = [
      `Provider status: ${manifest.providerStatus}`,
      `Live charges executed: ${String(manifest.liveChargesExecuted)}`,
      `One-time subtotal: ${manifest.orderSummary.formattedOneTimeSubtotal}`,
      `Monthly recurring: ${manifest.orderSummary.formattedMonthlyRecurring}`,
      `Staged total: ${manifest.orderSummary.formattedTotalDueToday}`,
      ...manifest.orderSummary.chargedLineItems.map(
        (line) => `Selected line item: ${line.name} (${formatCents(line.chargedCents, line.interval)})`,
      ),
    ]
    const markdown = renderSecretsMarkdown({
      unlockedDeliverableIds: manifest.unlockedDeliverableIds,
      customerSummaryLines: summaryLines,
    })
    triggerDownload('agentic-income-secrets-bundle.md', markdown, 'text/markdown;charset=utf-8')
  }

  function handleDownloadJson() {
    triggerDownload(
      'agentic-income-order-manifest.json',
      JSON.stringify(manifest, null, 2),
      'application/json;charset=utf-8',
    )
  }

  return (
    <div className="py-12 sm:py-16">
      {/* Funnel Progress Stepper */}
      <nav aria-label="Funnel steps" className="mb-8 rounded-2xl border border-border bg-surface/80 p-3 sm:p-4">
        <ol className="grid gap-2 text-xs sm:grid-cols-3">
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono text-accent">01</span>
            <Link href={`/funnel?order=${encodeURIComponent(token)}`} className="hover:text-ink">
              Core Offer &amp; Skill Add-Ons
            </Link>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3.5 py-2.5 text-muted">
            <span className="font-mono text-accent">02</span>
            <Link href={`/funnel/upgrade?order=${encodeURIComponent(token)}`} className="hover:text-ink">
              Self-Service Upgrades
            </Link>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl border border-accent/45 bg-accent/10 px-3.5 py-2.5 font-semibold text-ink">
            <span className="font-mono text-accent">03</span>
            <span>Ready-to-Connect Fulfillment Desk</span>
          </li>
        </ol>
      </nav>

      {/* Fulfillment Header + Download Actions */}
      <section className="rounded-3xl border border-accent/40 bg-surface/90 p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
              <span>providerStatus: {manifest.providerStatus}</span>
              <span className="text-muted">·</span>
              <span>liveChargesExecuted: {String(manifest.liveChargesExecuted)}</span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">
              Fulfillment Desk &amp; Agentic Income Secrets Reader
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Your staged order manifest and full 6-stream deliverable bundle are ready below. No external payment APIs were called and no live card charge was executed.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="cta min-h-[44px] text-sm"
            >
              Download Playbook (.md)
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="cta-secondary min-h-[44px] text-sm"
            >
              Download Order Manifest (.json)
            </button>
          </div>
        </div>

        {/* Ready-to-Connect Order Manifest Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-border bg-bg/70 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="font-mono text-xs font-semibold text-accent">
                Itemized Order Manifest
              </h2>
              <span className="font-mono text-xs text-muted">
                Staged total: <strong className="text-gold">{manifest.orderSummary.formattedTotalDueToday}</strong>
              </span>
            </div>

            <ul className="mt-4 space-y-3 text-sm">
              {manifest.orderSummary.lineItems.map((line) => (
                <li
                  key={line.id}
                  className="flex items-start justify-between gap-3 border-b border-border/50 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div>
                    <div className={line.supersededBy ? 'text-muted line-through' : 'font-medium text-ink'}>
                      {line.name}
                    </div>
                    <div className="font-mono text-[11px] text-muted">
                      {line.id} · {line.assetStatus === 'existing_built' ? 'Existing built' : 'Proposed new'}
                      {line.supersededBy ? ` · superseded by ${line.supersededBy}` : ''}
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-ink">
                    {line.supersededBy ? '$0' : formatCents(line.chargedCents, line.interval)}
                  </span>
                </li>
              ))}
            </ul>

            {manifest.orderSummary.bundleSavingsCents > 0 ? (
              <div className="mt-4 rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2 text-xs font-semibold text-accent">
                Bundle deduplication applied: saved {manifest.orderSummary.formattedBundleSavings}
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-border bg-bg/70 p-5">
            <h2 className="font-mono text-xs font-semibold text-accent-2">
              Merchant-of-Record &amp; Polar Catalog Bindings
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-muted">
              Supported adapters: <span className="font-mono text-ink">{manifest.supportedProviders.join(', ')}</span>. Live card transactions remain disabled until provider keys and release flags are explicitly enabled.
            </p>
            <ul className="mt-4 space-y-2 font-mono text-[11px]">
              {manifest.polarCatalogBindings.map((binding) => (
                <li
                  key={binding.itemId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-surface/70 px-3 py-2"
                >
                  <span className="text-ink">{binding.itemId}</span>
                  <span
                    className={
                      binding.catalogGateStatus === 'for_sale'
                        ? 'text-accent'
                        : binding.catalogGateStatus === 'checkout_gated'
                          ? 'text-gold'
                          : 'text-accent-2'
                    }
                  >
                    {binding.catalogGateStatus}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {manifest.orderSummary.sprintRequested ? (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-gold/45 bg-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-ink">
              <strong className="font-semibold text-gold">Scope-First Sprint Interest Flagged: </strong>
              Review the fixed-scope Implementation Sprint brief and acceptance gates before any invoice milestone.
            </div>
            <Link href="/offers/implementation-sprint" className="cta-secondary min-h-[44px] shrink-0 text-xs">
              Inspect Implementation Sprint Scope
            </Link>
          </div>
        ) : null}
      </section>

      {/* Interactive 6-Stream Playbook Reader */}
      <section className="mt-12 rounded-3xl border border-border bg-surface/90 p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono text-xs font-semibold text-accent">
              Core Deliverable · Interactive Playbook Reader
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
              {SECRETS_PLAYBOOK.title} (All 6 Streams)
            </h2>
          </div>
          <span className="font-mono text-xs text-muted">
            Updated {SECRETS_PLAYBOOK.updatedAt}
          </span>
        </div>

        {/* Stream Selector Tabs */}
        <div
          role="tablist"
          aria-label="Agentic Income Secrets streams"
          className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SECRETS_PLAYBOOK.chapters.map((chapter) => {
            const selected = chapter.id === activeChapter.id
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveStreamId(chapter.id)}
                className={
                  selected
                    ? 'flex min-h-[44px] flex-col items-start rounded-xl border border-accent bg-accent/15 px-4 py-3 text-left'
                    : 'flex min-h-[44px] flex-col items-start rounded-xl border border-border bg-bg/65 px-4 py-3 text-left transition-colors hover:border-accent/50'
                }
              >
                <span className="font-mono text-[11px] font-bold text-accent">
                  Stream {chapter.number}
                </span>
                <span className="mt-0.5 text-sm font-semibold text-ink">{chapter.title}</span>
              </button>
            )
          })}
        </div>

        {/* Active Stream Full Chapter Panel */}
        <article
          role="tabpanel"
          aria-label={`Stream ${activeChapter.number}: ${activeChapter.title}`}
          className="mt-6 rounded-2xl border border-border bg-bg/75 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-accent">
              Stream {activeChapter.number} · {activeChapter.priceBand}
            </span>
            <span className="font-mono text-xs text-muted">
              Time to first dollar: {activeChapter.timeToFirstDollar}
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-ink">{activeChapter.title}</h3>
          <p className="mt-1.5 text-sm text-accent-2">{activeChapter.subtitle}</p>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">{activeChapter.mechanism}</p>

          {/* 4-Stage Architecture */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface/80 p-4">
              <div className="font-mono text-xs font-semibold text-accent-2">01 Input</div>
              <p className="mt-1.5 text-xs leading-5 text-muted">{activeChapter.architecture.input}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface/80 p-4">
              <div className="font-mono text-xs font-semibold text-accent">02 Agent Work</div>
              <p className="mt-1.5 text-xs leading-5 text-muted">{activeChapter.architecture.agentWork}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface/80 p-4">
              <div className="font-mono text-xs font-semibold text-gold">03 Human Gate</div>
              <p className="mt-1.5 text-xs leading-5 text-muted">{activeChapter.architecture.humanGate}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface/80 p-4">
              <div className="font-mono text-xs font-semibold text-ink">04 Customer Output</div>
              <p className="mt-1.5 text-xs leading-5 text-muted">{activeChapter.architecture.customerOutput}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface/70 p-5">
              <div className="font-mono text-xs font-semibold text-accent">5-Step Execution Workflow</div>
              <ol className="mt-3 space-y-2.5 text-sm leading-6 text-muted">
                {activeChapter.workflowSteps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono text-xs font-bold text-accent">{index + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-border bg-surface/70 p-5">
              <div className="font-mono text-xs font-semibold text-gold">
                {activeChapter.scenarioEconomics.label}
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="border-b border-border/60 pb-2">
                  <dt className="text-xs text-muted">Monthly gross (illustrative)</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {activeChapter.scenarioEconomics.monthlyGrossIllustrative}
                  </dd>
                </div>
                <div className="border-b border-border/60 pb-2">
                  <dt className="text-xs text-muted">Direct costs (illustrative)</dt>
                  <dd className="font-mono text-muted">
                    {activeChapter.scenarioEconomics.directCostsIllustrative}
                  </dd>
                </div>
                <div className="border-b border-border/60 pb-2">
                  <dt className="text-xs text-muted">Founder hours / month</dt>
                  <dd className="font-mono text-ink">
                    {activeChapter.scenarioEconomics.founderHoursPerMonth}
                  </dd>
                </div>
              </dl>
              <ul className="mt-3 space-y-1 text-xs leading-5 text-muted">
                {activeChapter.scenarioEconomics.assumptions.map((assumption) => (
                  <li key={assumption}>· {assumption}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-accent-2">{activeChapter.scenarioEconomics.breakevenNote}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface/70 p-5">
              <div className="font-mono text-xs font-semibold text-gold">Failure Modes to Prevent</div>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {activeChapter.failureModes.map((mode) => (
                  <li key={mode} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{mode}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface/70 p-5">
              <div className="font-mono text-xs font-semibold text-accent">Human-Gate Checklist</div>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {activeChapter.humanGateChecklist.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>

      {/* Unlocked Proposed Deliverable Specs (Workbook & Proposed Skill Packs) */}
      {unlockedProposedSpecs.length > 0 ? (
        <section className="mt-12 space-y-6">
          <div>
            <div className="font-mono text-xs font-semibold text-gold">
              Unlocked Proposed Deliverables ({unlockedProposedSpecs.length})
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-ink">
              Complete Worksheets, Contracts &amp; Skill Specifications
            </h2>
          </div>

          {unlockedProposedSpecs.map((spec) => (
            <div key={spec.id} className="rounded-3xl border border-gold/40 bg-surface/90 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-gold">{spec.id}</span>
                <span className="font-mono text-xs text-muted">{spec.installTarget}</span>
              </div>
              <h3 className="mt-2 text-2xl font-bold text-ink">{spec.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{spec.summary}</p>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {spec.sections.map((section) => (
                  <div key={section.heading} className="rounded-2xl border border-border bg-bg/70 p-5">
                    <h4 className="font-mono text-xs font-semibold text-accent">{section.heading}</h4>
                    <div className="mt-3 space-y-2 text-sm leading-6 text-muted">
                      {section.body.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {spec.checklists.map((checklist) => (
                <div key={checklist.title} className="mt-6 rounded-2xl border border-border bg-bg/70 p-5">
                  <h4 className="font-mono text-xs font-semibold text-gold">{checklist.title}</h4>
                  <ul className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
                    {checklist.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {spec.artifactTemplates.map((tpl) => (
                <div key={tpl.filename} className="mt-6 rounded-2xl border border-border bg-bg p-5">
                  <div className="font-mono text-xs font-semibold text-accent-2">
                    Template: {tpl.filename}
                  </div>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs leading-6 text-ink/90">
                    <code>{tpl.content}</code>
                  </pre>
                </div>
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {/* Unlocked Existing Built Skill Packages & Workspace Assets */}
      {unlockedExistingItems.length > 0 ? (
        <section className="mt-12 space-y-6">
          <div>
            <div className="font-mono text-xs font-semibold text-accent">
              Unlocked Workspace-Built Assets &amp; Skill Packages ({unlockedExistingItems.length})
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-ink">
              Repository Provenance &amp; Install Specifications
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {unlockedExistingItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border bg-surface/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                    {item.statusBadge}
                  </span>
                  <span className="font-mono text-sm font-bold text-gold">{item.priceLabel}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-ink">{item.name}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{item.tagline}</p>

                <div className="mt-4 rounded-xl border border-border bg-bg/75 p-3 font-mono text-xs text-muted">
                  <div className="text-ink">Repo: {item.provenance.repo}</div>
                  <div>Path: {item.provenance.localPath}</div>
                  {item.skillPackage ? (
                    <div className="mt-1 text-accent-2">Target: {item.skillPackage.installTarget}</div>
                  ) : null}
                </div>

                {item.skillPackage ? (
                  <div className="mt-4">
                    <div className="font-mono text-[11px] text-muted">Included artifacts:</div>
                    <ul className="mt-1.5 space-y-1 font-mono text-xs text-ink/90">
                      {item.skillPackage.artifacts.map((artifact) => (
                        <li key={artifact}>· {artifact}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {item.provenance.existingOfferSlug ? (
                  <div className="mt-4">
                    <Link
                      href={`/offers/${item.provenance.existingOfferSlug}`}
                      className="cta-secondary min-h-[44px] text-xs"
                    >
                      Inspect Full Offer Specification
                    </Link>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
