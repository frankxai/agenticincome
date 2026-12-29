import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentWorkflowProof } from '@/components/AgentWorkflowProof'
import { HomeWaitlist } from '@/components/HomeWaitlist'
import { StreamOpening } from '@/components/home/StreamOpening'
import { CharacterPlate, type CharacterKind } from '@/components/motion/CharacterPlate'
import { CinematicMotion } from '@/components/motion/CinematicMotion'
import '@/components/motion/cinematic.css'
import '@/components/motion/depth/depth.css'
import { GlassDefs } from '@/components/motion/depth/GlassDefs'
import { verifiedEconomicsPrograms, verifiedRangeLabel } from '@/lib/affiliate'
import incomeModels from '@/data/income-models.json'
import catalog from '@/products/catalog.json'
import { checkoutUrl, getOffer } from '@/lib/offers'
import { catalogRefusal, checkoutRelease, isCheckoutLive, type CatalogProduct } from '@/lib/polar'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import mcpManifest from '@/public/.well-known/mcp.json'
import pkg from '@/package.json'

export const metadata: Metadata = {
  title: 'Build your first AI-powered revenue stream · Agentic Income',
  description:
    'Compare six business models using your time, target and reach. Download a personalized validation plan, then build and test your offer.',
  alternates: { canonical: '/' },
  verification: {
    other: {
      'business-profile-verification': '1SaSa2IS5Yn9oqJu-Mz8d0JbQLNMZ0mruHjSLMS7eTg',
    },
  },
  openGraph: { url: '/' },
}

const MCP_TOOLS = [
  { name: 'list_income_models', desc: 'The three ways to work with us and what each one delivers.' },
  { name: 'get_income_model', desc: 'One of the three in full, with scope and next steps.' },
  { name: 'search_partner_programs', desc: 'The partner registry: rates, cookies, status, disclosed links.' },
  { name: 'get_partner_program', desc: 'Full record with commission note, source URL, verification date.' },
  { name: 'list_products', desc: 'The products and whether each one can be bought today.' },
  { name: 'fit_check', desc: 'Which of the three suits your hours, budget, audience and skills.' },
  { name: 'get_playbook', desc: 'The free starter kit and dated knowledge-track summaries.' },
]

/** The home page shows the first records. /tools holds the full catalog. */
const PARTNER_ROWS = 6

/** Three ways to get help. They sit beside the six income streams and do not replace them. */
const WAYS = [
  {
    name: 'We build it with you',
    what: 'One working workflow in your own repository, tested before you accept it.',
    how: 'We agree what it does, how you will check it and who approves it. Then we build.',
    when: 'A fixed two-day sprint, or a longer one agreed up front.',
    risk: 'The scope keeps growing. We write down what is left out before we start.',
    href: '/offers/implementation-sprint', link: 'See the implementation sprint',
  },
  {
    name: 'You use a kit',
    what: 'Templates, skills and guides that you install and run yourself.',
    how: 'You read the file list first, then follow the instructions in the kit.',
    when: 'The Starter Kit is free and ready today.',
    risk: 'A kit goes out of date. Check its date and version before you rely on it.',
    href: '/delivery/starter-kit', link: 'Open the free Starter Kit',
  },
  {
    name: 'You study the open code',
    what: 'A real affiliate audit you can read, run and change, with its source.',
    how: 'Inputs, code and output are public. A person decides what gets published.',
    when: 'Open today.',
    risk: 'Paid links can bend advice. We label ours and show when each rate was checked.',
    href: '/proof', link: 'See the proof',
  },
] as const

type Product = CatalogProduct

/** Whether a buyer can pay for this product today. */
function isOnSale(p: Product): boolean {
  const offer = getOffer(p.id)
  return isCheckoutLive(p.id) || Boolean(offer && checkoutUrl(offer))
}

function priceLabel(p: Product): string {
  if (p.price_cents === 0) return 'Free'
  const dollars = `$${(p.price_cents / 100).toFixed(0)}`
  return p.interval ? `${dollars}/${p.interval}` : dollars
}

type BuildStep = {
  kind: CharacterKind
  name: string
  line: string
  /** A file that exists in this repository. Cited, read at build time, never linked. */
  path: string
  rows: Array<{ label: string; value: string }>
}

const SOURCE_DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const formatDate = (iso: string) => SOURCE_DATE.format(new Date(`${iso}T00:00:00Z`))

function sourceHost(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/**
 * Lines for the slab that carries a data file's name: the fields this page already publishes from that file,
 * printed as JSON. Decoration only. Internal notes and link fields in the files never pass through here.
 */
function fileHead(data: unknown, lines = 20): string {
  return JSON.stringify(data, null, 2)
    .split('\n')
    .slice(0, lines)
    .map((line) => (line.length > 68 ? `${line.slice(0, 67)}…` : line))
    .join('\n')
}

function ChapterMark({ index, label }: { index: string; label: string }) {
  return (
    <div className="cine-mark" aria-hidden="true">
      <span>{index}</span>
      <span>{label}</span>
    </div>
  )
}

export default function Home() {
  const models = incomeModels.models
  const verified = verifiedEconomicsPrograms()
  const products = catalog.products as Product[]

  // Every value in the build path is read from a repository file at build time.
  const paid = products.filter((product) => product.price_cents > 0)
  const someOnSale = paid.some(isOnSale)
  const permitted = paid.filter((product) => catalogRefusal(product) === null)
  const starterFile = PACK_MANIFESTS['starter-kit']?.files[0]
  const buildSteps: BuildStep[] = [
    {
      kind: 'auditor',
      name: 'Audit',
      line: 'Read what exists before proposing a change.',
      path: 'scripts/audit-affiliate.mjs',
      rows: [
        { label: 'run', value: 'pnpm run audit:affiliate' },
        { label: 'script', value: pkg.scripts['audit:affiliate'] },
      ],
    },
    {
      kind: 'architect',
      name: 'Architect',
      line: 'Pick one delivery route and write its boundary down.',
      path: 'data/income-models.json',
      rows: [
        { label: 'routes', value: models.map((model) => model.id).join(' · ') },
        { label: 'updatedAt', value: incomeModels.updatedAt },
      ],
    },
    {
      kind: 'implementer',
      name: 'Implement',
      line: 'Ship deliverables as files with sizes anyone can check.',
      path: 'lib/pack-manifests.ts',
      rows: starterFile
        ? [
            { label: 'file', value: starterFile.path },
            { label: 'size', value: `${starterFile.bytes} bytes · ${starterFile.totalLines} lines` },
          ]
        : [],
    },
    {
      kind: 'verifier',
      name: 'Verify',
      line: 'Run every check before anyone is asked to trust the result.',
      path: 'package.json',
      rows: [
        { label: 'run', value: 'pnpm run merge:gate' },
        { label: 'script', value: pkg.scripts['merge:gate'] },
      ],
    },
    {
      kind: 'human',
      name: 'Human gate',
      line: 'Checkout stays closed until a person changes the catalog status.',
      path: 'products/catalog.json',
      rows: [
        { label: 'passed the catalog check', value: permitted.length ? permitted.map((product) => product.name).join(' · ') : 'none' },
        { label: 'not passed yet', value: `${paid.length - permitted.length} of ${paid.length} paid products` },
        { label: 'updatedAt', value: catalog.updatedAt },
      ],
    },
  ]
  const stepCount = String(buildSteps.length).padStart(2, '0')

  // What each slab behind the terminal prints: only values already shown elsewhere on this page.
  const sheetModels = fileHead({ updatedAt: incomeModels.updatedAt, models: models.map((model) => ({ id: model.id, name: model.name })) })
  const sheetPrograms = fileHead({
    programs: verified.map((program) => ({ tool: program.tool, commission: program.commission, commissionVerifiedAt: program.commissionVerifiedAt })),
  })
  const sheetCatalog = fileHead({ updatedAt: catalog.updatedAt, products: products.map((product) => ({ id: product.id, name: product.name })) })

  return (
    <CinematicMotion>
      <GlassDefs />
      {/* SCENE 1: a working comparison, then the plan it produces */}
      <StreamOpening />

      {/* SCENE 2 — the build path: a technical spine, one step and one repository artifact at a time */}
      <section className="section-band cine-chapter" data-scene="build-path" aria-labelledby="build-path-title">
        <div className="cine-pin" data-cine="pin">
          <ChapterMark index="02" label="build path" />
          <div className="cine-spine">
            <div className="cine-spine-head">
              <div className="kicker">The build path</div>
              <h2 id="build-path-title" className="display-h2">Audit, architect, implement, verify. Then a person approves.</h2>
              <ol className="cine-rail" aria-hidden="true">
                <li className="cine-rail-progress" data-cine="rail-progress" />
                {buildSteps.map((step, index) => (
                  <li key={step.kind} className="cine-rail-node" data-cine="rail-node">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {step.name}
                  </li>
                ))}
              </ol>
            </div>
            <ol className="cine-steps">
              {buildSteps.map((step, index) => (
                <li key={step.kind} className="cine-step" data-cine="step">
                  <CharacterPlate kind={step.kind} index={String(index + 1).padStart(2, '0')} />
                  <div className="cine-step-body">
                    <div className="cine-step-count">{String(index + 1).padStart(2, '0')} / {stepCount}</div>
                    <h3>{step.name}</h3>
                    <p>{step.line}</p>
                    {step.rows.length ? (
                      <div className="cine-artifact" translate="no">
                        <div className="cine-artifact-path">{step.path}</div>
                        <dl>
                          {step.rows.map((row) => (
                            <div key={row.label}>
                              <dt>{row.label}</dt>
                              <dd>{row.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <AgentWorkflowProof />

      {/* Demand capture: one waitlist block after the proof, shown only while the list can record an address */}
      <HomeWaitlist />

      {/* SCENE 3 — the three service & delivery routes, a stacking deck */}
      <section className="section-band cine-chapter" data-scene="routes">
        <div className="cine-pin" data-cine="pin">
          <ChapterMark index="03" label="working together" />
          <div className="section-heading" data-cine-reveal>
            <div className="kicker">Ways to work with us</div>
            <h2 className="display-h2">Have it built, use a kit, or study the open code.</h2>
          </div>
          <div className="cine-deck">
            {WAYS.map((way, index) => (
              <div key={way.name} className="cine-route" data-cine="card">
                <div className="cine-route-main">
                  <div className="cine-route-meta">
                    <span className="cine-route-count">{String(index + 1).padStart(2, '0')} / {String(WAYS.length).padStart(2, '0')}</span>
                  </div>
                  <h3>{way.name}</h3>
                  <p>{way.what}</p>
                  <Link href={way.href} className="cine-way-link">{way.link}</Link>
                </div>
                <dl className="cine-route-fields">
                  <div><dt>How it works</dt><dd>{way.how}</dd></div>
                  <div><dt>When</dt><dd>{way.when}</dd></div>
                  <div className="is-boundary"><dt>What can go wrong</dt><dd>{way.risk}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE 4 — partner economics board */}
      <section className="section-band cine-chapter" data-scene="partners">
        <ChapterMark index="04" label="partner economics" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="section-heading" data-cine-reveal>
            <div className="kicker text-[color:var(--color-gold)]">The partner economics board</div>
            <h2 className="display-h2">We publish the rates and when we checked them.</h2>
          </div>
          <Link href="/tools" className="cta-secondary">See all {verified.length} programs</Link>
        </div>
        <div className="cine-board mt-8">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Partner economics comparison">
            <table className="cine-rates w-full text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th scope="col" className="px-5 py-4 font-medium">Program</th>
                  <th scope="col" className="px-5 py-4 font-medium">Commission</th>
                  <th scope="col" className="px-5 py-4 font-medium">Cookie window</th>
                  <th scope="col" className="px-5 py-4 font-medium">Status</th>
                  <th scope="col" className="px-5 py-4 font-medium">Verified</th>
                </tr>
              </thead>
              <tbody>
                {verified.slice(0, PARTNER_ROWS).map((program) => {
                  const host = program.commissionSourceUrl ? sourceHost(program.commissionSourceUrl) : null
                  return (
                    <tr key={program.tool}>
                      <td className="px-5 py-4 font-semibold text-ink">{program.tool}</td>
                      <td className="px-5 py-4 text-ink">
                        <span className="cine-rate">
                          {program.commission}
                          {program.commissionVerifiedAt ? <i data-cine="sweep" aria-hidden="true" /> : null}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted">{program.cookieDays ? `${program.cookieDays} days` : 'not published'}</td>
                      <td className="px-5 py-4 text-muted">{program.status}</td>
                      <td className="px-5 py-2 cine-verified">
                        {program.commissionVerifiedAt ? <time dateTime={program.commissionVerifiedAt}>{formatDate(program.commissionVerifiedAt)}</time> : null}
                        {program.commissionSourceUrl && host ? (
                          <a
                            href={program.commissionSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            aria-label={`${program.tool} program terms on ${host} (source, not an affiliate link)`}
                          >
                            {host}
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted">
          Affiliate links disclosed. Rates verified {verifiedRangeLabel(verified)} against each program&apos;s own terms.
          If a date is more than 90 days old, open the source before you rely on the rate.
        </p>
        <p className="mt-6 text-lg text-ink">Commissions are one of six streams. <a href="#your-plan" className="underline underline-offset-4 hover:text-accent">See which one fits you</a></p>
      </section>

      {/* SCENE 5a — the MCP server, staged as an inspector */}
      <section className="section-band cine-chapter" data-scene="mcp">
        <ChapterMark index="05" label="what your agent can query" />
        <div className="cine-mcp-head">
          <div className="section-heading" data-cine-reveal>
            <div className="kicker">What your agent gets</div>
            <h2 className="display-h2">Let your agent ask the questions.</h2>
            <p className="mt-3 max-w-xl text-[color:var(--color-muted)]">
              This site is an MCP server. Connect Claude Code or another client and it can check your fit, read the partner records and list the products.
            </p>
          </div>
          <div className="cine-object" data-cine="terminal-stage">
            {/* The files the endpoint answers from (app/api/mcp imports all three). Decoration; the terminal carries the content. */}
            <div className="cine-sheet cine-sheet-3" data-cine="sheet" data-excerpt={sheetCatalog} aria-hidden="true"><span>products/catalog.json</span></div>
            <div className="cine-sheet cine-sheet-2" data-cine="sheet" data-excerpt={sheetPrograms} aria-hidden="true"><span>data/programs.json</span></div>
            <div className="cine-sheet cine-sheet-1" data-cine="sheet" data-excerpt={sheetModels} aria-hidden="true"><span>data/income-models.json</span></div>
            <div
              className="terminal"
              role="img"
              aria-label="Terminal: connecting the agentic-income MCP server with Claude Code and running the fit_check tool, which returns a services-model recommendation"
            >
              <div className="terminal-bar">
                <i /><i /><i />
                <span className="ml-2">shell — live endpoint /api/mcp</span>
              </div>
              <div className="terminal-body">
                <div className="t-out"><span className="t-accent">$</span> <span className="text-ink">claude mcp add --transport http agentic-income \</span></div>
                <div className="t-out">    https://www.agenticincome.ai/api/mcp</div>
                <div className="t-cmd mt-3" data-cine="type">fit_check hours=10 budget=200 audience=no code=yes</div>
                <div className="t-out" data-cine="resolve">{'{'} &quot;model&quot;: &quot;services&quot;,</div>
                <div className="t-out" data-cine="resolve">  &quot;why&quot;: &quot;10 focused hours and working code</div>
                <div className="t-out" data-cine="resolve">    skills price you into agent-assisted</div>
                <div className="t-out" data-cine="resolve">    delivery work first.&quot;,</div>
                <div className="t-out" data-cine="resolve">  &quot;read&quot;: &quot;/start&quot; {'}'}<span className="t-caret ml-2" /></div>
              </div>
            </div>
          </div>
        </div>
        <div className="cine-inspector mt-8" data-cine-reveal>
          <div className="cine-inspector-bar">
            <span>/api/mcp</span>
            <span>{MCP_TOOLS.length} of {mcpManifest.tools.length} tools</span>
          </div>
          <ol className="cine-rows" data-cine="inspector">
            {MCP_TOOLS.map((tool, index) => (
              <li key={tool.name} className="cine-row cine-row-tool">
                <span className="cine-row-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div className="cine-row-name font-mono" translate="no">{tool.name}</div>
                <p className="cine-row-desc">{tool.desc}</p>
              </li>
            ))}
          </ol>
          <Link href="/mcp" className="cine-inspector-link">
            <span className="font-mono text-xs font-semibold text-gold">/mcp</span>
            <span>Connect snippets, tool reference, and the free-tools promise.</span>
          </Link>
        </div>
      </section>

      {/* the doctrine */}
      <section className="section-band manifesto-band cine-doctrine">
        <p className="manifesto-line" data-cine-reveal>Agents build. <span className="mline-emerald">Humans hold the gate.</span></p>
        <p className="manifesto-line" data-cine-reveal>Partner rates dated and sourced.</p>
        <p className="manifesto-line" data-cine-reveal>We sell machinery and education — <span className="mline-cyan">never outcomes.</span></p>
      </section>

      <section className="section-band grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center" aria-labelledby="featured-blueprint">
        <div>
          <div className="kicker">For technical publishers</div>
          <h2 id="featured-blueprint" className="display-h2 mt-3">Publish tool comparisons readers can check.</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">The Agentic Income Blueprint gives independent publishers seven files: a comparison template, dated partner records, commission disclosures and rules for when to stop. It fits one of the six streams. For the others, start with the free plan.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/offers/blueprint" className="cta-secondary">See what is in the Blueprint</Link>
          </div>
          <p className="mt-4 text-sm text-muted">{isOnSale(products.find((p) => p.id === 'blueprint')!) ? 'The offer page has the price and the refund terms.' : 'Checkout is closed. The free Starter Kit covers the first comparison.'}</p>
        </div>
        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <span className="font-semibold text-ink">Files in the Blueprint</span>
            <span className="font-mono text-xs text-accent">{PACK_MANIFESTS.blueprint.files.length} files</span>
          </div>
          <ul className="divide-y divide-border">
            {PACK_MANIFESTS.blueprint.files.map((file) => (
              <li key={file.path} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <code className="min-w-0 break-all text-sm text-ink">{file.path.split('/').pop()}</code>
                <span className="font-mono text-xs text-muted">{file.sizeLabel}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-5 py-4 text-sm text-muted">{PACK_MANIFESTS.blueprint.totalSizeLabel} in total. Names and sizes come from the package manifest.</div>
        </div>
      </section>

      {/* SCENE 5b — products, status-honest from the catalog, staged as an inspector */}
      <section className="section-band cine-chapter" id="products" data-scene="catalog">
        <ChapterMark index="06" label="catalog" />
        <div className="section-heading" data-cine-reveal>
          <div className="kicker text-[color:var(--color-gold)]">Products</div>
          <h2 className="display-h2">Choose a field guide or toolkit.</h2>
          <p className="mt-3 max-w-xl text-[color:var(--color-muted)]">
            {someOnSale
              ? 'Download the free starter kit or inspect a paid pack’s contents and checkout availability.'
              : 'The starter kit is free to download. The paid packs are not on sale yet, but you can read what each one contains.'}
          </p>
        </div>
        <div className="cine-inspector mt-8" data-cine-reveal>
          <div className="cine-inspector-bar">
            <span>products/catalog.json</span>
            <span>{products.length} products · updated {formatDate(catalog.updatedAt)}</span>
          </div>
          <ol className="cine-rows" data-cine="inspector">
            {products.map((product, index) => {
              const isFree = product.price_cents === 0
              const catalogAdmitsSale = catalogRefusal(product) === null
              const checkoutAvailable = isOnSale(product)
              const accessLabel = isFree
                ? 'Free download'
                : checkoutAvailable
                  ? checkoutRelease() === 'sandbox' ? 'Test checkout' : 'Checkout available'
                  // The sentence above the list already says it when nothing is on sale.
                  : someOnSale ? 'Not on sale yet' : null
              return (
                <li key={product.id} className={`cine-row cine-row-product ${isFree ? '' : 'is-commercial'}`}>
                  <span className="cine-row-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-lg font-bold">{product.name}</h3>
                    {accessLabel ? <div className="price-state">{accessLabel}</div> : null}
                  </div>
                  <div className="cine-row-price">
                    {isFree || catalogAdmitsSale ? (
                      <div className={`price-tag ${isFree ? 'free' : ''}`}>{priceLabel(product)}</div>
                    ) : null}
                  </div>
                  <div className="cine-row-action">
                    {isFree ? (
                      <Link href="/delivery/starter-kit" className="cta-secondary !px-4 !py-2 text-sm">
                        Open the starter kit
                      </Link>
                    ) : checkoutAvailable ? (
                      <Link href={`/offers/${product.id}`} className="cine-row-link">
                        Read the offer
                      </Link>
                    ) : (
                      <Link href={`/offers/${product.id}`} aria-label={`Inspect scope of ${product.name}`} className="cine-row-link">
                        Inspect scope
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="mt-6 max-w-3xl font-mono text-[0.7rem] leading-relaxed text-[color:var(--color-muted)]" data-cine-reveal>
          NO INCOME PROMISES — we sell machinery and education, never outcomes. Some research links
          are commission links, always disclosed inline.
        </p>
      </section>

      {/* SCENE 6 — close: one calm frame with the next-step actions and the network handoff */}
      <section className="cine-close" data-scene="close" aria-labelledby="close-title">
        <div className="cine-bleed cine-bleed-close" aria-hidden="true" />
        <ChapterMark index="07" label="next step" />
        <div className="cine-close-actions" data-cine-reveal>
          <h2 id="close-title">Pick one stream. <span>Test it this week.</span></h2>
          <div className="assembly-actions">
            <a href="#your-plan" className="cta">Build my free plan</a>
            <Link href="/offers/implementation-sprint" className="cta-secondary">Scope an implementation</Link>
          </div>
        </div>
        <div className="conversion-band" data-cine-reveal>
          <div>
            <div className="kicker text-[color:var(--color-accent-2)]">The network</div>
            <h2>Agentic Passive Income</h2>
            <p>
              Our sister site covers content engines, product lines and affiliate systems. It has its own MCP server.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <a
              href="https://www.agenticpassiveincome.com"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-secondary"
            >
              agenticpassiveincome.com
            </a>
            <a
              href="https://www.agenticpassiveincome.com/mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-secondary"
            >
              Its MCP endpoint
            </a>
          </div>
        </div>
      </section>
    </CinematicMotion>
  )
}
