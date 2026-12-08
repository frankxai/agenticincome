import type { Metadata } from 'next'
import Link from 'next/link'
import { baseOpenGraph } from '@/lib/open-graph'
import { SECRETS_PLAYBOOK, type IncomeStreamId } from '@/lib/secrets-playbook'
import { getFunnelCatalog } from '@/lib/funnel-catalog'
import { ApprovalTrace, type TraceNode } from '@/components/funnel/ApprovalTrace'
import { BoundaryNote } from '@/components/funnel/BoundaryNote'
import { ChapterSpecimen } from '@/components/funnel/ChapterSpecimen'
import { FunnelSection } from '@/components/funnel/FunnelSection'
import { PriceLine } from '@/components/funnel/PriceLine'
import { StatusTag, type StatusState } from '@/components/funnel/StatusTag'
import { StreamLedger, type StreamLedgerRow } from '@/components/funnel/StreamLedger'

export const metadata: Metadata = {
  title: 'Six streams, six clocks',
  description:
    'The field manual for six agentic income streams: five-step workflows, labeled illustrative economics, failure modes, and the approval a person has to own. $47, one payment.',
  alternates: { canonical: '/secrets' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Agentic Income Secrets · six streams, six clocks',
    description:
      'Six distinct cash-flow mechanisms, each with its own clock, its own verification burden and its own gate. Stream 01 is readable in full on this page.',
    url: '/secrets',
  },
}

type StreamProfile = {
  id: IncomeStreamId
  number: string
  title: string
  promise: string
  artifact: string
  timeShort: string
  maintenanceShort: string
  priceShort: string
  bullets: readonly [string, string, string]
  /** The deck's skip line, lower case so it reads after the label. */
  wrongFor: string
}

/**
 * Public names, promises and skip lines come from docs/funnel/COPY-DECK.md.
 * Time, maintenance and price are the chapter's own values from
 * lib/secrets-playbook.ts; the short forms below drop only the qualifier.
 */
const PROFILES: readonly StreamProfile[] = [
  {
    id: 'services',
    number: '01',
    title: 'Productized agent services and scoped sprints',
    promise: 'Sell a fixed-scope sprint the client can inspect, at a price you can defend.',
    artifact: 'A preview branch and a handoff note',
    timeShort: '7 to 21 days',
    maintenanceShort: 'low between sprints',
    priceShort: '$750 to $4,500 per sprint',
    bullets: [
      'The five-step path from one narrow pain point to a preview link and a handoff note the client can operate.',
      'The scope contract pattern: deliverables, an out-of-scope list and acceptance checks, so the retainer creep has a written stopping point.',
      'Illustrative economics: two fixed-scope sprints a month at $1,500 each, $120 in model, hosting and merchant costs, about 3% processing, and 28 to 36 founder hours.',
    ],
    wrongFor: 'you want income that arrives without a sales conversation. This stream is sold, not listed.',
  },
  {
    id: 'skill-products',
    number: '02',
    title: 'Self-serve digital toolkits and skill packages',
    promise: 'Turn one workflow you already run into a pack that sells without you on the call.',
    artifact: 'A checksummed pack',
    timeShort: '14 to 30 days',
    maintenanceShort: '2 to 4 hours a month',
    priceShort: '$17 to $147 one-time',
    bullets: [
      'The packaging order: SKILL.md, MANIFEST.json, SHA-256 hashes, then checkout. Files first, buy button second.',
      'The stale-file failure mode and the byte check that catches it before a buyer does.',
      'The $17 to $147 one-time band, the 2 to 4 hour monthly maintenance floor for errata, and the illustrative economics behind both.',
    ],
    wrongFor: 'you will not maintain files after launch. Errata is part of the product.',
  },
  {
    id: 'partner-systems',
    number: '03',
    title: 'Evidence-first comparison and recurring partner systems',
    promise: 'Rank for the comparisons buyers already search, with the disclosure above the link.',
    artifact: 'A dated comparison page',
    timeShort: '30 to 90 days',
    maintenanceShort: '3 to 5 hours a month',
    priceShort: '15% to 60% recurring',
    bullets: [
      'A three-tool evaluation log with dated pricing URLs and the failure cases you hit yourself.',
      'The rule that a zero-commission option gets equal billing on every page, so the recommendation survives the payout.',
      'The illustrative cohort math, with the indexing window, the churn assumption and the zero revenue in the first two months named.',
    ],
    wrongFor: 'you need money this month. Indexing takes 30 to 90 days and partner approval takes longer.',
  },
  {
    id: 'mcp-endpoints',
    number: '04',
    title: 'Agent-callable MCP and metered endpoint products',
    promise: 'Charge agents per call without letting a wallet run unattended.',
    artifact: 'A metered receipt',
    timeShort: '21 to 45 days',
    maintenanceShort: '4 to 8 hours a month',
    priceShort: '$0.01 to $0.50 per call',
    bullets: [
      'The split between free read-only discovery and paid metered execution, and why the two must not share a route.',
      'The spend cap pattern: an amount, a period, and a rule that only a human can raise it.',
      'Illustrative unit math on 10,000 metered calls a month, with compute, facilitator and observability costs named per call.',
    ],
    wrongFor: 'you will not review a schema. This stream fails on a loose validation rule, and it fails with money attached.',
  },
  {
    id: 'research-continuity',
    number: '05',
    title: 'Niche research briefs and paid registry continuity',
    promise: 'Get paid monthly to check what everyone else assumes is still true.',
    artifact: 'A dated brief',
    timeShort: '14 to 30 days',
    maintenanceShort: '4 to 6 hours a month',
    priceShort: '$15 to $49 a month',
    bullets: [
      'The brief format: primary URL, as-of date, and a diff table instead of commentary.',
      'The 5 to 7 hour monthly budget that keeps the promise, on a 4 to 6 hour floor, plus the scope line that stops it becoming unpriced consulting.',
      'Cancel and refund terms written before the first subscriber arrives, not after the first complaint.',
    ],
    wrongFor: 'you would rather write opinion. This stream only pays for verified term changes.',
  },
  {
    id: 'vertical-templates',
    number: '06',
    title: 'Deployable vertical templates and micro-workflow licensing',
    promise: 'License the site you already shipped, minus the keys and the client data.',
    artifact: 'A clean repository archive',
    timeShort: '21 to 45 days',
    maintenanceShort: '3 to 6 hours a month',
    priceShort: '$49 to $199 per license',
    bullets: [
      'The clean-room strip: secret scan, client paths removed, synthetic seed data, .env.example in place of real config.',
      'License language for one organization, with redistribution excluded in writing.',
      'The release checks: build, type check, and renders at 390, 768 and 1440 pixels before a demo goes public.',
    ],
    wrongFor: 'you have never shipped a production site. There is nothing to extract yet.',
  },
]

const CLOCKS = [
  'Services close in days and need a signature.',
  'Packs close in weeks and need a manifest.',
  'Partner income arrives in months and needs dated sources.',
  'Metered calls close in minutes and need a spend cap.',
  'Briefings renew monthly on fresh primary sources.',
  'Templates sell when a demo runs and the archive is clean.',
] as const

const FIELD_NOTE = [
  'For a long time I ran one income stream and called it a business. Scoped services, fixed price, fixed scope, delivered on a branch with a handoff note. It held up, until I took three weeks off calls and the pipeline emptied, which is what a services business does when the founder stops selling.',
  'The obvious fix was affiliate comparisons. I built a set of them. Nothing arrived for months, because indexing is slow, partner approvals are slower, and the payout only exists while the reader stays subscribed. Same effort as a sprint, completely different clock.',
  'For most of a year I treated these as one skill with six settings. They are six businesses that happen to share a toolkit. Pick one that does not match your calendar and your proof, and the work is real while the money never lands.',
] as const

const TRACE: readonly TraceNode[] = [
  {
    label: 'Input',
    detail: 'Brief, repo access, acceptance criteria',
  },
  {
    label: 'Agent work',
    detail: 'Inspect, draft, scaffold, check',
  },
  {
    label: 'Human approval',
    detail: 'Scope, invoice, security, signoff',
  },
  {
    label: 'Buyer artifact',
    detail: 'Preview, test command, handoff note',
  },
]

type ManifestRow = {
  name: string
  basis: string
  state: StatusState
  label: string
}

const MANIFEST: readonly ManifestRow[] = [
  {
    name: 'Stream 01 chapter',
    basis: 'Architecture, five steps, illustrative economics, three failure modes and four gate checks. Readable in full on this page.',
    state: 'specimen',
    label: 'on this page',
  },
  {
    name: 'The other five chapters',
    basis: 'The same structure as stream 01. They ship with the playbook and are summarized here, not published.',
    state: 'proposed',
    label: 'proposed',
  },
  {
    name: 'Interactive reader',
    basis: 'The same six chapters in a reader with a dated revision line. No separate charge.',
    state: 'proposed',
    label: 'proposed',
  },
  {
    name: 'Markdown and JSON bundle',
    basis: 'So the work leaves the browser: chapter text, step lists and the economics tables.',
    state: 'proposed',
    label: 'proposed',
  },
  {
    name: 'One written review, when the cohort opens',
    basis: 'Of your stream score and first offer draft. Offered to founding-cohort buyers after the first edition ships. The list opens at /start.',
    state: 'included',
    label: 'after launch',
  },
  {
    name: 'First-Dollar Sprint workbook, $17',
    basis: 'A weighted rubric, a 14-day checklist and a pre-launch signoff sheet. Ships as its own file with the first edition, not a chapter in the book.',
    state: 'proposed',
    label: 'separate',
  },
]

const FIT = [
  'You already run an agent setup and need the commercial layer under it.',
  'You will choose one stream this week and run its five steps, not all six at once.',
  'You want the gate list, the failure modes and the arithmetic before you spend a month.',
  'You would rather read a chapter than a promise.',
] as const

const SKIP = [
  'You want income that arrives without a sales conversation. Stream 01 is sold, not listed.',
  'You need money this month. Partner income takes 30 to 90 days to index, and approval takes longer.',
  'You will not maintain files or review a schema. Streams 02 and 04 fail exactly there.',
  'You have never shipped a production site. Stream 06 has nothing to extract yet.',
] as const

const OBJECTIONS: readonly (readonly [string, string])[] = [
  [
    '$47 feels high for a document.',
    'It is a book, not a document: six chapters, thirty workflow steps, twenty-four gate checks, and the arithmetic behind each stream. When checkout opens, the merchant refunds it within 30 days if it does not change how you choose.',
  ],
  [
    'I am not technical.',
    'Then streams one, two, three and five are your range. Streams four and six assume you can read a schema or ship a site. The book says which is which, and it does not pretend the technical streams are for everyone.',
  ],
  [
    'AI content is slop.',
    'Most of it is, because nobody checked it. Every chapter ends with a gate list and a claims audit for that reason. The product is the checking, not the generation.',
  ],
  [
    'I do not have time for this.',
    'The book is short by design. The first decision takes one sitting, and the sprint plans are sized to real weeks, not retreats. If you have no hour this month, wait.',
  ],
  [
    'Will this work in my niche?',
    'The six streams are mechanisms, not niches, and the book names the vertical each one suits. If your niche has no buyer with a budget and a search habit, no playbook fixes that. It will tell you early.',
  ],
  [
    'What if I want a refund?',
    'When checkout opens, write one line to the merchant within 30 days and the $47 comes back. No form, no interview. The guarantee covers the price, not your hours or any revenue result.',
  ],
  [
    'I already bought a course like this.',
    'Then check whether it named the human gate for each stream. Most stop at prompts and leave you to discover the money rules during a live launch. This one starts there and stays there.',
  ],
  [
    "Aren't these just prompts?",
    'No. Each chapter is a mechanism: who pays, what the deliverable is, what it costs to run, what fails, and what a person must approve. Prompts are the smallest part and the easiest to replace.',
  ],
  [
    'Why pay when the MIT skills are free?',
    'The open pack gives you schemas and a quote desk to inspect. The playbook gives you the commercial reasoning across all six streams, including the failure modes. Use both. Start free and see whether you want the map.',
  ],
  [
    'Is it built yet?',
    'Not yet. It is a proposed build and the site says so above the button. The preview records your choices in this browser only. The founding-cohort list opens at /start when the first edition is dated.',
  ],
  [
    'What if I pick the wrong stream?',
    'The selection section is built for exactly that, and the workbook adds weights. If you still pick wrong, the failure is a wasted sprint, not a lost year, and the other five chapters are already paid for.',
  ],
  [
    'Do I need a specific tool?',
    'No. The workflows assume a general agent setup and name the tool categories rather than brands. Stream four is the exception, because metered endpoints need a real HTTP surface and a schema you can test.',
  ],
]

const chapterById = new Map(SECRETS_PLAYBOOK.chapters.map((chapter) => [chapter.id, chapter]))

function requireChapter(id: IncomeStreamId) {
  const chapter = chapterById.get(id)
  if (!chapter) throw new Error(`chapter ${id} is missing from the playbook`)
  return chapter
}

const streamOne = requireChapter('services')

const ledgerRows: readonly StreamLedgerRow[] = PROFILES.map((profile) => ({
  number: profile.number,
  title: profile.title,
  promise: profile.promise,
  artifact: profile.artifact,
  maintenance: profile.maintenanceShort,
  time: profile.timeShort,
  price: profile.priceShort,
  href: `#stream-${profile.number}`,
}))

const streamTitle = (id: IncomeStreamId) =>
  PROFILES.find((profile) => profile.id === id)?.title ?? chapterById.get(id)?.title ?? ''

export default function SecretsPage() {
  const catalog = getFunnelCatalog()
  const coreOffer = catalog.find((item) => item.id === 'agentic-income-secrets')

  return (
    <div className="pb-2">
      <section className="dos-section dos-section-first" aria-labelledby="secrets-title">
        <div className="dos-hero">
          <div className="dos-hero-copy">
            <p className="dos-product-line">
              Agentic Income Secrets
              <span>/ field manual, six streams</span>
            </p>
            <h1 id="secrets-title" className="dos-hero-title">
              Six streams, six clocks. The gate makes one real.
            </h1>
            <p className="dos-lede">
              A field manual for six distinct cash-flow mechanisms, each with workflows, labeled
              illustrative economics, its failure modes, and the approval a person has to make.
            </p>
            <div className="dos-price-row">
              <PriceLine amount={coreOffer?.priceLabel ?? '$47'} note="one payment, no subscription" />
              <StatusTag state="proposed">proposed build</StatusTag>
            </div>
            <div className="dos-actions">
              <Link href="/funnel" className="btn-solid">
                Get the playbook, $47
              </Link>
              <a href="#stream-01" className="btn-quiet">
                Read stream 01
              </a>
              <a href="#included" className="btn-text btn-hero-tertiary">
                See what is in the bundle
              </a>
            </div>
            <BoundaryNote label="Checkout is not connected">
              No card is charged today. The button opens a preview order in this browser. Nothing is
              sent and no list is joined.
            </BoundaryNote>
            <p className="dos-meta hidden sm:block">
              Six streams, five steps per workflow, four gate checks per chapter. No countdown timer.
            </p>
          </div>

          <div>
            <ChapterSpecimen
              chapter={streamOne}
              variant="plate"
              title={streamTitle('services')}
              tab="stream 01 / services.md"
              note="specimen"
            />
          </div>
        </div>

        <div className="dos-section">
          <div className="dos-columns">
            <div>
              <p className="dos-note-head">field note / why six and not one</p>
              <div className="mt-4 grid gap-3.5">
                {FIELD_NOTE.map((paragraph) => (
                  <p key={paragraph} className="dos-body max-w-2xl">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            <div>
              <p className="dos-note-head">the six clocks, one line each</p>
              <ol className="mt-4">
                {CLOCKS.map((clock, index) => (
                  <li
                    key={clock}
                    className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-3 border-t border-[color:var(--color-rule)] py-2.5 text-[0.95rem] leading-relaxed text-[color:var(--color-body)]"
                  >
                    <span className="pt-0.5 font-mono text-[0.7rem] text-[color:var(--color-muted)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{clock}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <FunnelSection
        id="selection"
        marker="02"
        markerLabel="the decision ledger"
        title="Pick by clock, not by mood."
        lede="Each row names the first artifact you can hand over, the maintenance it needs, how long the money takes and the band it sells in. Stream 01 is open below. The other five open as summaries."
      >
        <StreamLedger rows={ledgerRows} />
        <p className="dos-meta mt-5 max-w-2xl">
          Time and maintenance are the floors each chapter states, not an average across the six.
          Price bands are the stated band, with the qualifier removed for the row.
        </p>
      </FunnelSection>

      <FunnelSection
        id="stream-01"
        marker="03"
        markerLabel="stream 01, opened"
        title="Stream 01, opened."
        lede={PROFILES[0].promise}
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-12">
          <ChapterSpecimen chapter={streamOne} title={streamTitle('services')} />

          <aside className="order-first lg:order-none lg:sticky lg:top-24">
            <p className="dos-note-head">the approval trace</p>
            <div className="mt-5">
              <ApprovalTrace
                nodes={TRACE}
                closed={false}
                caption="Cyan marks the agent's work. Gold marks the approval a person owns. The last node stays open on purpose: nothing has been delivered yet, so the trace closes on the branch, when a client accepts the preview."
              />
            </div>
            <div className="mt-7">
              <BoundaryNote label="What this page does not promise">
                No client, no preview and no revenue today. The chapter is the reasoning and the gate
                list. The sprint is the work.
              </BoundaryNote>
            </div>
          </aside>
        </div>
      </FunnelSection>

      <FunnelSection
        id="streams"
        marker="04"
        markerLabel="the other five"
        title="The other five, summarized."
        lede="The promise, the three things inside, and the line that says who should skip it. That is the whole of the public summary for each one."
      >
        <div>
          {PROFILES.slice(1).map((profile) => {
            const chapter = chapterById.get(profile.id)
            return (
              <article
                key={profile.id}
                id={`stream-${profile.number}`}
                className="scroll-mt-24 border-t border-[color:var(--color-rule)] py-8 lg:py-10"
              >
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
                  <div>
                    <p className="dos-meta">stream {profile.number}</p>
                    <h3 className="mt-1.5 font-display text-[1.45rem] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[1.65rem]">
                      {profile.title}
                    </h3>
                    <p className="dos-body mt-2.5 max-w-lg">{profile.promise}</p>
                    {chapter ? (
                      <dl className="mt-5 grid">
                        <div className="grid grid-cols-[8.75rem_minmax(0,1fr)] gap-3 border-t border-[color:var(--color-rule)] py-1.5">
                          <dt className="pt-0.5 font-mono text-[0.67rem] leading-relaxed text-[color:var(--color-muted)]">
                            time to first dollar
                          </dt>
                          <dd className="text-[0.87rem] leading-snug text-[color:var(--color-body)]">
                            {chapter.timeToFirstDollar}
                          </dd>
                        </div>
                        <div className="grid grid-cols-[8.75rem_minmax(0,1fr)] gap-3 border-t border-[color:var(--color-rule)] py-1.5">
                          <dt className="pt-0.5 font-mono text-[0.67rem] leading-relaxed text-[color:var(--color-muted)]">
                            maintenance floor
                          </dt>
                          <dd className="text-[0.87rem] leading-snug text-[color:var(--color-body)]">
                            {chapter.maintenanceFloor}
                          </dd>
                        </div>
                        <div className="grid grid-cols-[8.75rem_minmax(0,1fr)] gap-3 border-y border-[color:var(--color-rule)] py-1.5">
                          <dt className="pt-0.5 font-mono text-[0.67rem] leading-relaxed text-[color:var(--color-muted)]">
                            price band
                          </dt>
                          <dd className="font-mono text-[0.8rem] leading-snug text-[color:var(--color-body)]">
                            {chapter.priceBand}
                          </dd>
                        </div>
                      </dl>
                    ) : null}
                  </div>

                  <div>
                    <ul className="grid gap-2.5">
                      {profile.bullets.map((bullet, index) => (
                        <li
                          key={bullet}
                          className="grid grid-cols-[1.7rem_minmax(0,1fr)] gap-2.5 text-[0.95rem] leading-relaxed text-[color:var(--color-body)]"
                        >
                          <span
                            aria-hidden="true"
                            className="pt-0.5 font-mono text-[0.7rem] text-[color:var(--color-muted)]"
                          >
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5">
                      <BoundaryNote label="wrong for you if">{profile.wrongFor}</BoundaryNote>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}

          <p className="dos-body mt-8 max-w-2xl">
            Those five are summaries. Each full chapter, with its architecture table, workflow,
            economics, failure modes and gate checks, ships with the playbook.
          </p>
        </div>
      </FunnelSection>

      <FunnelSection
        id="boundaries"
        marker="05"
        markerLabel="where it breaks"
        title="What fails, and what stays with you."
        lede="Stream 01's three failure modes on the left. On the right, the four checks that keep the money, the domain and the publish decision with a person."
      >
        <div className="dos-columns">
          <div>
            <p className="dos-note-head">three ways this stream fails</p>
            <ul className="dos-note-list is-failure">
              {streamOne.failureModes.map((mode, index) => (
                <li key={mode}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{mode}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="dos-note-head">four things the agent does not get</p>
            <ul className="dos-note-list">
              {streamOne.humanGateChecklist.map((item, index) => (
                <li key={item}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </FunnelSection>

      <FunnelSection
        id="included"
        marker="06"
        markerLabel="what is in the package"
        title="What is in the package, item by item."
        lede="Four things arrive with the playbook, one of them optional. Each item carries its real status, and proposed means it is not a download today."
      >
        <div className="manifest">
          {MANIFEST.map((row) => (
            <div key={row.name} className="manifest-row">
              <p className="manifest-name">{row.name}</p>
              <p className="manifest-basis">{row.basis}</p>
              <span className="manifest-tag">
                <StatusTag state={row.state}>{row.label}</StatusTag>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <BoundaryNote label="Fulfillment is not wired">
            Nothing in this list is delivered by email yet. Delivery opens with the first edition,
            and the reservation you leave today does not charge a card.
          </BoundaryNote>
        </div>
      </FunnelSection>

      <FunnelSection
        id="fit"
        marker="07"
        markerLabel="fit and skip"
        title="Who this fits, and who should skip it."
        lede="Read the right column first. A playbook bought for the wrong stream is a month spent building something nobody asked to buy."
      >
        <div className="dos-columns">
          <div>
            <p className="dos-note-head">this fits you if</p>
            <ul className="dos-note-list">
              {FIT.map((item, index) => (
                <li key={item}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="dos-note-head">skip it if</p>
            <ul className="dos-note-list is-failure">
              {SKIP.map((item, index) => (
                <li key={item}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </FunnelSection>

      <FunnelSection
        id="offer"
        marker="08"
        markerLabel="the offer docket"
        title="The docket: $47, one payment."
        lede="The playbook is the reasoning layer. It sits below the $67 blueprint because you do not install it, and above the $17 workbook because the workbook is a worksheet for a decision this book teaches."
      >
        <div className="dos-docket">
          <div className="dos-docket-main">
            <div>
              <p className="dos-note-head">why $47</p>
              <p className="dos-body mt-3 max-w-2xl">
                It is the price of one stream pack already on this site, and it buys the map for all
                six. It sits below the $67 blueprint because this is the reasoning layer, not the
                working desk you install. It sits above the $17 workbook because the workbook is a
                worksheet for a decision this book teaches you to make. And it is not a $9
                tripwire, because a $9 buyer is not a builder and the support would cost more than
                the sale.
              </p>
            </div>

            <dl className="dos-receipt">
              <div className="dos-receipt-row">
                <dt>
                  Agentic Income Secrets
                  <small>six chapters, reader, Markdown and JSON bundle</small>
                </dt>
                <dd>$47</dd>
              </div>
              <div className="dos-receipt-row">
                <dt>
                  First-Dollar Sprint workbook
                  <small>optional, ships with the first edition</small>
                </dt>
                <dd>$17</dd>
              </div>
              <div className="dos-receipt-row">
                <dt>Total if you add the workbook</dt>
                <dd>$64</dd>
              </div>
            </dl>

            <div>
              <p className="dos-note-head">the guarantee</p>
              <p className="dos-body mt-3 max-w-2xl">
                When checkout opens, read it for 30 days. If it does not change how you would choose
                your next stream, write one line to the merchant and the $47 comes back. No form, no
                interview, no question about what you did not like.
              </p>
              <p className="dos-body mt-3 max-w-2xl">
                What it does not cover: your hours, your tooling bill, or any revenue result. I
                cannot refund what I do not control, and I will not pretend otherwise. Refunds run
                through the merchant of record, so the window is theirs and it is 30 days.
              </p>
            </div>
          </div>

          <div className="dos-docket-side">
            <PriceLine amount="$47" note="one payment, no subscription" />
            <p className="dos-body text-[0.95rem]">
              One payment. No subscription. Checkout is not connected and no card is charged today.
              The button opens a preview order in this browser. Nothing is sent.
            </p>
            <div className="dos-actions">
              <Link href="/funnel" className="btn-solid">
                Get the playbook, $47
              </Link>
            </div>
            <a href="#included" className="btn-text">
              See what is in the bundle
            </a>
            <BoundaryNote label="if the build runs late">
              When checkout opens, a refund before the first edition ships will be part of the terms.
            </BoundaryNote>
            <p className="dos-meta">
              $17 once for the workbook. It does not add a stream. It removes the week you would
              spend deciding which one.
            </p>
          </div>
        </div>
      </FunnelSection>

      <FunnelSection
        id="objections"
        marker="09"
        markerLabel="questions"
        title="Twelve questions, answered plainly."
        lede="Placed before the last button, because an honest answer is cheaper than a refund."
      >
        <div className="objections">
          {OBJECTIONS.map(([question, answer]) => (
            <details key={question} className="objection">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 grid gap-5 border-t border-[color:var(--color-rule)] pt-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <PriceLine amount="$47" note="one payment, no subscription" />
            <p className="dos-body mt-2 max-w-xl">
              Six streams, six clocks, and the gate that turns one of them into a business you can
              defend.
            </p>
            <a href="#selection" className="btn-text mt-1">
              Back to the ledger
            </a>
          </div>
          <div className="dos-actions sm:justify-end">
            <Link href="/funnel" className="btn-solid">
              Get the playbook, $47
            </Link>
          </div>
        </div>
      </FunnelSection>
    </div>
  )
}
