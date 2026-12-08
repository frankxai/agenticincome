import type { Metadata } from 'next'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { SECRETS_PLAYBOOK } from '@/lib/secrets-playbook'
import { getFunnelCatalog, getSkillAddons } from '@/lib/funnel-catalog'

export const metadata: Metadata = {
  title: 'Agentic Income Secrets · 6-Stream Playbook',
  description:
    'The complete field manual for building six distinct agentic income streams with explicit human gates, concrete 5-step workflows, and labeled illustrative economics.',
  alternates: { canonical: '/secrets' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Agentic Income Secrets · 6-Stream Playbook',
    description:
      'Build and run six distinct agentic income streams with explicit human approval gates, real unit economics, and modular skill-package add-ons.',
    url: '/secrets',
  },
}

const VALUE_STACK_ROWS = [
  {
    tier: 'Core Offer',
    name: 'Agentic Income Secrets: 6-Stream Playbook',
    format: 'Interactive Reader + Markdown Bundle',
    status: 'Proposed next build',
    value: '$47',
  },
  {
    tier: 'Order Bump',
    name: 'First-Dollar Sprint & Stream Selector Workbook',
    format: '14-Day Execution Worksheet + Scoring Rubric',
    status: 'Proposed next build',
    value: '$17',
  },
  {
    tier: 'Workspace Desk',
    name: 'Agentic Income Blueprint v3.0 (7-File Git Desk)',
    format: 'Verified 7-File Archive + SHA-256 Manifest',
    status: 'Built in workspace',
    value: '$67',
  },
  {
    tier: 'Governance Skills',
    name: 'Agentic Business OS 4-Pack Bundle (incl. Claims Guard)',
    format: '4 Portable SKILL.md Packs + Registry',
    status: 'Built in workspace',
    value: '$99',
  },
  {
    tier: 'Pathfinder + Partner Ops',
    name: 'AI-Native Business Pathfinder + Affiliate Ops & Audit Packs',
    format: 'Staged MIT Skill Packages',
    status: 'Built skill asset (packaging staged)',
    value: '$58 ($29 + $29)',
  },
] as const

export default function SecretsPage() {
  const catalog = getFunnelCatalog()
  const skillAddons = getSkillAddons()
  const coreOffer = catalog.find((item) => item.id === 'agentic-income-secrets')
  const story = SECRETS_PLAYBOOK.epiphanyBridgeStory

  return (
    <div className="py-14 sm:py-20">
      {/* Hook */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface/90 p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_18%,rgba(16,185,129,0.14),transparent_38%),radial-gradient(circle_at_12%_88%,rgba(245,158,11,0.10),transparent_42%)]"
        />
        <div className="relative max-w-4xl">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent">
            <span>Core Product · {coreOffer?.priceLabel ?? '$47'}</span>
            <span className="text-muted">·</span>
            <span>Ready-to-connect self-service funnel</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">
            Agentic Income Secrets
          </h1>
          <p className="mt-3 text-lg font-medium text-accent-2 sm:text-xl">
            {SECRETS_PLAYBOOK.subtitle}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-muted sm:text-lg">
            {story.hook}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/funnel" className="cta min-h-[44px] text-sm sm:text-base">
              Enter the Value Ladder Funnel
            </Link>
            <Link href="/catalog" className="cta-secondary min-h-[44px] text-sm sm:text-base">
              Inspect All {catalog.length} Assets &amp; Add-Ons
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-bg/70 p-4">
              <div className="font-mono text-xs font-semibold text-accent">6 Distinct Streams</div>
              <div className="mt-1 text-sm text-ink">
                Services, digital packs, comparisons, metered MCP, research briefs, and vertical templates.
              </div>
            </div>
            <div className="rounded-xl border border-border bg-bg/70 p-4">
              <div className="font-mono text-xs font-semibold text-gold">Human-Gated Design</div>
              <div className="mt-1 text-sm text-ink">
                Every workflow pairs AI speed with explicit founder approval on money, claims, and shipping.
              </div>
            </div>
            <div className="rounded-xl border border-border bg-bg/70 p-4">
              <div className="font-mono text-xs font-semibold text-accent-2">{`${skillAddons.length} Skill Add-Ons`}</div>
              <div className="mt-1 text-sm text-ink">
                {skillAddons.filter((item) => item.assetStatus === 'existing_built').length} built workspace packages and{' '}
                {skillAddons.filter((item) => item.assetStatus === 'proposed_new').length} proposed next builds.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Epiphany Bridge Story */}
      <section className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-border bg-surface/80 p-6 sm:p-8">
          <div className="font-mono text-xs font-semibold text-gold">Epiphany Bridge · Why Six Streams</div>
          <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
            Stop betting on prompt tricks. Map the exact mechanism that earns buyer trust.
          </h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-muted sm:text-base">
            <p>
              <strong className="text-ink">The false start: </strong>
              {story.backstory}
            </p>
            <p>
              <strong className="text-ink">The structural shift: </strong>
              {story.epiphany}
            </p>
            <p>
              <strong className="text-ink">The new opportunity: </strong>
              {story.newOpportunity}
            </p>
          </div>
        </div>

        <aside className="rounded-2xl border border-border bg-surface/80 p-6 sm:p-8">
          <div className="font-mono text-xs font-semibold text-accent">Operating Principles</div>
          <h3 className="mt-2 text-xl font-semibold text-ink">Non-negotiable boundaries</h3>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-muted">
            {SECRETS_PLAYBOOK.corePrinciples.map((principle, index) => (
              <li key={principle} className="flex gap-3 rounded-xl border border-border/70 bg-bg/60 p-3.5">
                <span className="font-mono text-xs font-bold text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* 6 Streams Breakdown */}
      <section id="streams" className="mt-16 scroll-mt-24">
        <div className="max-w-3xl">
          <div className="font-mono text-xs font-semibold text-accent">Inside the Playbook</div>
          <h2 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">
            All 6 Agentic Income Stream Types
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted sm:text-base">
            Stream 01 is expanded in full below as an inspectable chapter preview. Expand any of the remaining five streams to inspect its architecture, 5-step execution plan, labeled scenario math, failure modes, and human-gate checklist.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {SECRETS_PLAYBOOK.chapters.map((chapter, index) => (
            <details
              key={chapter.id}
              open={index === 0}
              className="group rounded-2xl border border-border bg-surface/85 open:border-accent/45"
            >
              <summary className="flex cursor-pointer list-none flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-xs font-bold text-accent">
                      Stream {chapter.number}
                    </span>
                    <span className="font-mono text-xs text-gold">{chapter.priceBand}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold text-ink sm:text-2xl">{chapter.title}</h3>
                  <p className="mt-1 text-sm text-muted">{chapter.subtitle}</p>
                </div>
                <div className="shrink-0 font-mono text-xs font-semibold text-accent group-open:text-gold">
                  <span className="group-open:hidden">Inspect chapter</span>
                  <span className="hidden group-open:inline">Hide chapter</span>
                </div>
              </summary>

              <div className="border-t border-border/80 px-5 pb-6 pt-5 sm:px-6">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-border bg-bg/60 p-3.5">
                    <div className="font-mono text-[11px] text-muted">Time to first dollar</div>
                    <div className="mt-1 text-sm font-medium text-ink">{chapter.timeToFirstDollar}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/60 p-3.5">
                    <div className="font-mono text-[11px] text-muted">Maintenance floor</div>
                    <div className="mt-1 text-sm font-medium text-ink">{chapter.maintenanceFloor}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/60 p-3.5">
                    <div className="font-mono text-[11px] text-muted">Recommended add-ons</div>
                    <div className="mt-1 font-mono text-xs text-accent-2">
                      {chapter.recommendedAddons.join(' · ')}
                    </div>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-7 text-ink/90">{chapter.mechanism}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-border bg-bg/70 p-4">
                    <div className="font-mono text-xs font-semibold text-accent-2">01 Input</div>
                    <p className="mt-1.5 text-xs leading-5 text-muted">{chapter.architecture.input}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/70 p-4">
                    <div className="font-mono text-xs font-semibold text-accent">02 Agent Work</div>
                    <p className="mt-1.5 text-xs leading-5 text-muted">{chapter.architecture.agentWork}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/70 p-4">
                    <div className="font-mono text-xs font-semibold text-gold">03 Human Gate</div>
                    <p className="mt-1.5 text-xs leading-5 text-muted">{chapter.architecture.humanGate}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/70 p-4">
                    <div className="font-mono text-xs font-semibold text-ink">04 Customer Output</div>
                    <p className="mt-1.5 text-xs leading-5 text-muted">{chapter.architecture.customerOutput}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div className="rounded-xl border border-border bg-bg/60 p-5">
                    <div className="font-mono text-xs font-semibold text-accent">5-Step Execution Workflow</div>
                    <ol className="mt-3 space-y-2.5 text-sm leading-6 text-muted">
                      {chapter.workflowSteps.map((step, stepIndex) => (
                        <li key={step} className="flex gap-3">
                          <span className="font-mono text-xs font-bold text-accent">
                            {stepIndex + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-xl border border-border bg-bg/60 p-5">
                    <div className="font-mono text-xs font-semibold text-gold">
                      {chapter.scenarioEconomics.label}
                    </div>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2">
                        <dt className="text-xs text-muted">Monthly gross (illustrative)</dt>
                        <dd className="font-mono font-semibold text-ink">
                          {chapter.scenarioEconomics.monthlyGrossIllustrative}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2">
                        <dt className="text-xs text-muted">Direct costs (illustrative)</dt>
                        <dd className="font-mono text-muted">
                          {chapter.scenarioEconomics.directCostsIllustrative}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2">
                        <dt className="text-xs text-muted">Founder hours / month</dt>
                        <dd className="font-mono text-ink">
                          {chapter.scenarioEconomics.founderHoursPerMonth}
                        </dd>
                      </div>
                    </dl>
                    <ul className="mt-3 space-y-1 text-xs leading-5 text-muted">
                      {chapter.scenarioEconomics.assumptions.map((assumption) => (
                        <li key={assumption}>· {assumption}</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-accent-2">{chapter.scenarioEconomics.breakevenNote}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div className="rounded-xl border border-border bg-bg/60 p-5">
                    <div className="font-mono text-xs font-semibold text-gold">Failure Modes to Prevent</div>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                      {chapter.failureModes.map((mode) => (
                        <li key={mode} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                          <span>{mode}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border bg-bg/60 p-5">
                    <div className="font-mono text-xs font-semibold text-accent">Human-Gate Checklist</div>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                      {chapter.humanGateChecklist.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Value Stack Table */}
      <section className="mt-16 rounded-3xl border border-border bg-surface/90 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono text-xs font-semibold text-gold">Value Stack · Transparent Pricing</div>
            <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
              From $47 Core Playbook to the Complete Operating Suite
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Start with Agentic Income Secrets ($47), pair any modular skill pack on the funnel page, or step up to the $147 Operating Suite after checkout configuration to unlock $271 in standalone assets and save $124 automatically.
            </p>
          </div>
          <Link href="/funnel" className="cta min-h-[44px] shrink-0 text-sm">
            Configure Your Order in Funnel
          </Link>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border font-mono text-xs text-muted">
                <th scope="col" className="py-3 pr-4 font-medium">Role</th>
                <th scope="col" className="py-3 pr-4 font-medium">Asset</th>
                <th scope="col" className="py-3 pr-4 font-medium">Workspace Status</th>
                <th scope="col" className="py-3 text-right font-medium">Standalone</th>
              </tr>
            </thead>
            <tbody>
              {VALUE_STACK_ROWS.map((row) => (
                <tr key={row.name} className="border-b border-border/60">
                  <td className="py-3.5 pr-4 font-mono text-xs text-accent">{row.tier}</td>
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-ink">{row.name}</div>
                    <div className="text-xs text-muted">{row.format}</div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-muted">{row.status}</td>
                  <td className="py-3.5 text-right font-mono font-semibold text-gold">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-bg/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs leading-5 text-muted">
            <strong className="text-ink">Ready-to-connect billing boundary: </strong>
            The self-service funnel lets you configure the playbook, order bump, skill add-ons, and OTO upgrades end-to-end with zero live card charges executed.
          </div>
          <Link href="/funnel" className="cta-secondary min-h-[44px] shrink-0 text-sm">
            Go to /funnel
          </Link>
        </div>
      </section>
    </div>
  )
}
