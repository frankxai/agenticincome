import type { Metadata } from 'next'
import Link from 'next/link'
import blueprintManifest from '@/products/blueprint/MANIFEST.json' with { type: 'json' }
import waitlistRegistry from '@/data/waitlist-products.json'
import { FoundingReserve } from '@/components/FoundingReserve'
import { handleState, type ProductConfig } from '@/lib/demand-capture/handler'
import type { WaitlistState } from '@/lib/demand-capture/types'
import { formatClose, foundingWindow } from '@/lib/founding-window'
import { baseOpenGraph } from '@/lib/open-graph'
import { findCatalogProduct, isCheckoutLive } from '@/lib/polar'
import './founding.css'

/**
 * The founding window: one offer, one action, one closing date.
 *
 * Everything on the page is either read from the product itself (MANIFEST.json:
 * file names, byte sizes, digests, version, release date), read from the
 * catalog (the price), or read from configuration (the close date). Nothing is
 * counted, estimated, or timed. When the date is unset the page publishes no
 * date; when it has passed the page closes and drops the reservation entirely.
 *
 * Rendered per minute rather than once at build so the window closes on its own
 * and a checkout activation shows up without waiting for a new deployment.
 */
export const revalidate = 60

const DESCRIPTION =
  'A founding place for the Income Architecture Blueprint: $67 held for life, your name in the charter list inside the files, and one window that closes once.'

export const metadata: Metadata = {
  title: 'Founding window',
  description: DESCRIPTION,
  alternates: { canonical: '/founding' },
  openGraph: {
    ...baseOpenGraph,
    title: 'The founding window for the Income Architecture Blueprint',
    description: DESCRIPTION,
    url: '/founding',
  },
}

function money(cents: number): string {
  const whole = cents / 100
  return `$${Number.isInteger(whole) ? whole.toFixed(0) : whole.toFixed(2)}`
}

function kilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}

const TERMS = [
  ['Credit', 'Your name in the charter list inside the files.'],
  ['Window', 'Closes once, and does not reopen.'],
] as const

const CLAUSES = [
  {
    n: '01',
    title: 'Your price stays.',
    body: 'You pay once. When the line grows and a later edition costs more, the price on your receipt is the price you keep. There is no upgrade to buy and no renewal.',
    fact: 'Held by: the order receipt from the merchant of record.',
  },
  {
    n: '02',
    title: 'Your name ships in the file.',
    body: 'The Blueprint ships with a charter list: the people who joined before the window closed. Your name goes in that list, inside the delivered files. A public Founders page is separate and opt in, asked once at delivery.',
    fact: 'Written when the window closes. Until then the list is empty, and this page will not pretend otherwise.',
  },
  {
    n: '03',
    title: 'The window closes once.',
    body: 'When the window closes, the three terms end. There is no second round and no extension. The Blueprint stays on sale at the price on its own page.',
    fact: 'Set once by the founder, published here, never moved.',
  },
] as const

const AFTER = [
  ['Price', 'Held at the price on your receipt', 'Whatever the page says at the time'],
  ['Charter list', 'Your name goes in', 'The list is closed'],
  ['Reservation', 'Open until the closing date', 'Closed, and it does not reopen'],
] as const

/**
 * The reservation list, read on the server so the first paint is already true.
 * A read that fails is treated as closed: a form that takes an address nobody
 * stored is worse than no form.
 */
async function readWaitlist(): Promise<WaitlistState | null> {
  const product = (waitlistRegistry.products as ProductConfig[]).find((row) => row.id === 'agentic-income')
  if (!product) return null
  try {
    const { body } = await handleState(product)
    return body.open ? (body as WaitlistState) : null
  } catch (error) {
    console.error('founding: waitlist state read failed', error instanceof Error ? error.message : 'unknown')
    return null
  }
}

export default async function FoundingWindowPage() {
  const founding = foundingWindow()
  const catalogProduct = findCatalogProduct('blueprint')
  const priceLabel = money(catalogProduct?.price_cents ?? blueprintManifest.priceCents)
  const checkoutLive = isCheckoutLive('blueprint')
  const closed = founding.state === 'closed'
  const files = blueprintManifest.files
  // Only read the list when it is the door that will actually be shown.
  const waitlist = !closed && !checkoutLive ? await readWaitlist() : null

  return (
    <div className="fw">
      <header className="fw-head">
        <div className="fw-meta">
          <p className="fw-kicker">Founding window</p>
          <p className={`fw-stamp fw-stamp-${founding.state}`}>
            <span className="fw-dot" aria-hidden="true" />
            {founding.state === 'closed' ? 'Closed' : founding.state === 'open' ? 'Open' : 'Open, date at launch'}
          </p>
        </div>

        <h1 className="fw-title fw-rise">
          {closed ? 'The founding window is closed.' : 'Reserve your place in the founding window.'}
        </h1>

        <p className="fw-deck fw-rise">
          {closed
            ? `The window closed on ${formatClose(founding.closesAt)}. The Blueprint is still on sale at ${priceLabel}.`
            : `The Income Architecture Blueprint is ${priceLabel} once. A founding place adds three terms, and they do not come back.`}
        </p>

        {closed ? null : (
          <dl className="fw-terms fw-rise">
            <div className="fw-term">
              <dt>Price</dt>
              <dd>{priceLabel}, locked for life.</dd>
            </div>
            {TERMS.map(([term, value]) => (
              <div key={term} className="fw-term">
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {closed ? (
          <div className="fw-reserve fw-reserve-closed">
            <Link href="/offers/blueprint" className="cta-secondary fw-cta">
              Read the Blueprint offer
            </Link>
          </div>
        ) : (
          <section id="reserve" className="fw-reserve fw-rise" aria-labelledby="fw-reserve-title">
            <h2 id="fw-reserve-title" className="sr-only">
              Reserve a founding place
            </h2>
            <FoundingReserve checkoutLive={checkoutLive} priceLabel={priceLabel} waitlist={waitlist} />
          </section>
        )}
      </header>

      <section className="fw-band" aria-labelledby="fw-band-title">
        <p className="fw-band-label" id="fw-band-title">
          Closing date
        </p>
        {founding.state === 'open' ? (
          <>
            <p className="fw-date">{formatClose(founding.closesAt)}</p>
            <p className="fw-band-text">It closes then and does not reopen. The date is set once and never moved.</p>
          </>
        ) : founding.state === 'closed' ? (
          <>
            <p className="fw-date fw-date-closed">{formatClose(founding.closesAt)}</p>
            <p className="fw-band-text">The window closed on that date. It does not reopen, and there is no second round.</p>
          </>
        ) : (
          <>
            <p className="fw-band-undated">
              The window closes when the first cohort completes. The date is announced at launch, and it does not reopen.
            </p>
            <p className="fw-band-text">
              No date is published yet. When it is set, it appears here, and never a placeholder before that.
            </p>
          </>
        )}
      </section>

      <section className="fw-clauses" aria-labelledby="fw-clauses-title">
        <h2 className="fw-h2" id="fw-clauses-title">
          What a founding place adds.
        </h2>
        <p className="fw-lead">
          The Blueprint is the same seven files for everyone. A founding place changes three things, and only while the
          window is open.
        </p>

        <ol className="fw-clause-list">
          {CLAUSES.map((clause) => (
            <li key={clause.n} className="fw-clause">
              <p className="fw-clause-n" aria-hidden="true">
                {clause.n}
              </p>
              <div>
                <h3>{clause.title}</h3>
                <p>{clause.body}</p>
                <p className="fw-fact">{clause.fact}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="fw-after" aria-labelledby="fw-after-title">
        <h2 className="fw-h2" id="fw-after-title">
          Inside the window, and after.
        </h2>
        <p className="fw-lead">
          The three terms are the whole difference. Everything else about the Blueprint is the same for a founding buyer
          and a later one.
        </p>
        <table className="fw-table fw-table-split">
          <caption className="fw-caption">How each term reads while the window is open, and after it closes.</caption>
          <thead>
            <tr>
              <th scope="col" className="fw-split-rowhead">
                <span className="sr-only">Term</span>
              </th>
              <th scope="col">Inside the window</th>
              <th scope="col">After it closes</th>
            </tr>
          </thead>
          <tbody>
            {AFTER.map(([term, inside, after]) => (
              <tr key={term}>
                <th scope="row">{term}</th>
                <td>
                  <span className="fw-split-label">Inside the window</span>
                  {inside}
                </td>
                <td className="fw-after-cell">
                  <span className="fw-split-label">After it closes</span>
                  {after}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="fw-manifest" aria-labelledby="fw-manifest-title">
        <h2 className="fw-h2" id="fw-manifest-title">
          The files are the product.
        </h2>
        <p className="fw-lead">
          A git-ready operating desk: a build cadence with stop rules, a dated comparison matrix, a verified
          recurring-payer ledger, a four-stage offer ladder, and a fail-closed fulfillment checklist. Every buyer gets
          the same seven files, and nothing is held back from founding buyers.
        </p>

        <table className="fw-table">
          <caption className="fw-caption">
            Version {blueprintManifest.version}, released {blueprintManifest.releasedAt}. Sizes and digests are read from
            the product&rsquo;s own MANIFEST.json.
          </caption>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col">What it does</th>
              <th scope="col" className="fw-num">
                Size
              </th>
              <th scope="col" className="fw-digest-col">
                SHA-256
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.path}>
                <th scope="row" className="fw-file">
                  {file.filename}
                </th>
                <td>{file.role}</td>
                <td className="fw-num">{kilobytes(file.bytes)}</td>
                <td className="fw-digest-col">
                  <code title={file.sha256}>{file.sha256.slice(0, 12)}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="fw-close" aria-labelledby="fw-close-title">
        <div>
          <h2 className="fw-h2" id="fw-close-title">
            {closed ? 'The Blueprint is still here.' : 'One place, one price, one window.'}
          </h2>
          {closed ? (
            <p className="fw-lead">
              The founding terms are gone with the window. The operating desk itself is unchanged, and it is still the
              same seven files.
            </p>
          ) : (
            <p className="fw-lead">
              If the terms above are what you want, reserve the place. If they are not, the Blueprint is the same
              product without them.
            </p>
          )}
          <div className="fw-close-actions">
            {closed ? (
              <Link href="/offers/blueprint" className="cta fw-cta">
                Read the Blueprint offer
              </Link>
            ) : (
              <a href="#reserve" className="cta fw-cta">
                Reserve a founding place
              </a>
            )}
          </div>
        </div>

        <div className="fw-close-notes">
          <h3>Skip this if</h3>
          <p>
            You want a course, a community, or someone to build it for you. The Blueprint is seven files you run
            yourself, on your own tools and your own accounts.
          </p>
          <p className="fw-fine">
            {blueprintManifest.refundPolicy}. License: personal, for your own business, no resale. Read the{' '}
            <Link href="/offers/blueprint" className="fw-inline-link">
              full offer
            </Link>
            , the{' '}
            <Link href="/trust" className="fw-inline-link">
              trust and refund terms
            </Link>
            , or the{' '}
            <Link href="/delivery/blueprint" className="fw-inline-link">
              delivery desk
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  )
}
