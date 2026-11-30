import type { Metadata } from 'next'
import Link from 'next/link'
import { payingPrograms } from '@/lib/affiliate'
import { PACK_MANIFESTS } from '@/lib/pack-manifests'
import { StarterLoop } from '@/components/StarterLoop'
import { TrackOnView } from '@/components/TrackOnView'

export const metadata: Metadata = {
  title: 'Starter Kit Delivery',
  description: 'The Agentic Income first loop: choose a category, write the comparison, check the terms, and capture the audience.',
  robots: { index: false, follow: false },
}

const KIT_PATH = 'public/downloads/agentic-income-starter-kit.md'

export default function StarterKitDelivery() {
  const programs = payingPrograms().slice(0, 6)
  const kit = PACK_MANIFESTS['starter-kit']?.files.find((file) => file.diskPath === KIT_PATH)

  return (
    <div className="sheet">
      <TrackOnView event="delivery_view" payload={{ offer: 'starter-kit', source: 'delivery-page' }} />

      <header className="sheet-hero">
        <div>
          <span className="sheet-state" data-kind="free">
            Free, open now
          </span>
          <h1 className="sheet-title">Your first loop, in 30 minutes.</h1>
          <p className="sheet-lede">
            Five stages, one page, no signup. Fill a stage and it stays filled. At the end you have the category, the
            question, the pick, the terms you checked, and the promise that brings a reader back.
          </p>
          <div className="sheet-meta">
            <span>5 stages</span>
            {kit ? <span>{kit.sizeLabel}</span> : null}
            {kit ? <span>{kit.totalLines} lines</span> : null}
            <span>Saved in this browser</span>
          </div>
          <div className="sheet-actions">
            <a href="#loop" className="cta">
              Start at stage one
            </a>
          </div>
        </div>

        <aside className="sheet-panel" aria-label="What the loop produces">
          <span className="sheet-label">What you leave with</span>
          <div className="sheet-ledger">
            {[
              ['Category', 'One you have used yourself'],
              ['Question', 'One a buyer would type'],
              ['Pick', 'The honest winner and the alternative'],
              ['Terms', 'Checked, with the date'],
              ['Capture', 'One thing worth subscribing for'],
            ].map(([name, role], index) => (
              <div key={name} className="sheet-row">
                <span className="sheet-row-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <div className="sheet-row-name">{name}</div>
                  <div className="sheet-row-role">{role}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </header>

      <section id="loop" className="sheet-section scroll-mt-24">
        <span className="sheet-label">The loop</span>
        <h2 className="sheet-h2">Five decisions, in the order that keeps them honest.</h2>
        <p className="sheet-intro">
          This is the same sequence as the file, with the fields where the file has blanks. Stage four is a check, and it
          comes before the ask, so the recommendation is never shaped by the payout.
        </p>
        <div className="mt-8">
          <StarterLoop />
        </div>
      </section>

      <section className="sheet-section">
        <div className="sheet-split">
          <div>
            <span className="sheet-label">The file</span>
            <h2 className="sheet-h2">Take the same loop as Markdown.</h2>
            <p className="sheet-prose">
              The download is the kit the loop is built from, with the same five stages and the skip conditions written
              on the first page. It opens in any editor and versions in git.
            </p>
            <div className="sheet-actions">
              <a href="/downloads/agentic-income-starter-kit.md" className="cta-secondary" download>
                Download the Markdown kit
              </a>
            </div>
          </div>
          <div>
            <span className="sheet-label">Recurring shortlist</span>
            <h2 className="sheet-h2">Programs that can compound, and what to check first.</h2>
            <p className="sheet-intro">
              Read from the same catalog that powers the site. Terms change, so check each program page before you
              publish a rate.
            </p>
            <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface/70">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted">
                    <th scope="col" className="px-4 py-3 font-medium">
                      Tool
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Commission
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Recurring
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {programs.map((program) => (
                    <tr key={program.tool} className="border-t border-border">
                      <td className="px-4 py-3 font-semibold text-ink">{program.tool}</td>
                      <td className="px-4 py-3 text-ink">{program.commission}</td>
                      <td className="px-4 py-3 text-muted">{program.recurring}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="sheet-section">
        <span className="sheet-label">Boundaries</span>
        <h2 className="sheet-h2">What the kit will not do.</h2>
        <ul className="sheet-list">
          <li>It will not write the comparison for you. It gives you the order to write it in.</li>
          <li>It will not work for a category you have not used yourself.</li>
          <li>No revenue figures. The kit contains no earnings table to misread.</li>
          <li>It is not the Blueprint. The seven desk files are a separate product at $67.</li>
        </ul>
      </section>

      <footer className="sheet-foot">
        <p>
          <span className="sheet-label">Next rung</span>
          When the first loop is clear, the Blueprint puts seven files behind it so every later comparison follows the
          same desk.
        </p>
        <Link href="/offers/blueprint">The Blueprint, $67</Link>
      </footer>
    </div>
  )
}
