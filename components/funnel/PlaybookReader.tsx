'use client'

import { useId, useState } from 'react'
import { SECRETS_PLAYBOOK, type IncomeStreamId } from '@/lib/secrets-playbook'
import styles from './dossier.module.css'

const FIELDS = [
  { label: '01 input', key: 'input' },
  { label: '02 agent work', key: 'agentWork' },
  { label: '03 human approval', key: 'humanGate' },
  { label: '04 buyer artifact', key: 'customerOutput' },
] as const

function DotItems({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.dotList}>
      {items.map((item) => (
        <li key={item}>
          <span aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * The playbook, opened as one paper page at a time. Desktop keeps a 280px
 * chapter index pinned beside a 68ch column; the phone gets the same index as
 * a labelled stream selector. All six chapters are readable here, so the
 * reader is a specimen, not a promise of a future file.
 */
export function PlaybookReader() {
  const chapters = SECRETS_PLAYBOOK.chapters
  const [activeId, setActiveId] = useState<IncomeStreamId>('services')
  const active = chapters.find((chapter) => chapter.id === activeId) ?? chapters[0]
  const selectId = useId()
  const headingId = useId()
  const economics = active.scenarioEconomics

  return (
    <div className={styles.reader}>
      <nav className={styles.readerIndex} aria-label="Chapter index">
        <p className={styles.readerIndexLabel}>six chapters / pick one</p>
        <ol className={styles.indexList}>
          {chapters.map((chapter) => {
            const current = chapter.id === active.id
            return (
              <li key={chapter.id}>
                <button
                  type="button"
                  className={styles.indexBtn}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => setActiveId(chapter.id)}
                >
                  <span className={styles.indexNum}>{chapter.number}</span>
                  <span className={styles.indexTitle}>{chapter.title}</span>
                  <span className={styles.indexMeta}>{chapter.priceBand}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className={styles.readerIndexNote}>
          The other five chapters open here too. Nothing in this reader is behind a paywall or an
          email address.
        </p>
      </nav>

      <div className={styles.readerSelect}>
        <label className={styles.readerSelectLabel} htmlFor={selectId}>
          Stream
        </label>
        <select
          id={selectId}
          className={styles.readerSelectInput}
          value={active.id}
          onChange={(event) => setActiveId(event.target.value as IncomeStreamId)}
        >
          {chapters.map((chapter) => (
            <option key={chapter.id} value={chapter.id}>
              {chapter.number} / {chapter.title}
            </option>
          ))}
        </select>
        <p className={styles.readerSelectNote}>
          All six chapters open here. Nothing is behind a paywall or an email address.
        </p>
      </div>

      <article className={styles.readerPane} aria-labelledby={headingId}>
        <div className={styles.readerHead}>
          <div>
            <p className={styles.readerKicker}>
              stream {active.number} of 06 / specimen chapter
            </p>
            <h3 id={headingId} className={styles.readerTitle}>
              {active.title}
            </h3>
          </div>
          <p className={styles.readerTime}>{active.timeToFirstDollar}</p>
        </div>

        <p className={styles.readerLead}>{active.subtitle}</p>
        <p className={styles.readerBody}>{active.mechanism}</p>

        <dl className={styles.readerMeta}>
          <div>
            <dt>maintenance floor</dt>
            <dd>{active.maintenanceFloor}</dd>
          </div>
          <div>
            <dt>price band</dt>
            <dd>{active.priceBand}</dd>
          </div>
        </dl>

        <details className={styles.fold} open>
          <summary>the four fields</summary>
          <div className={styles.foldBody}>
            <div className="doc-grid-2">
              {FIELDS.map((field) => (
                <div key={field.key} className="doc-cell">
                  <span className="doc-cell-label">{field.label}</span>
                  <p className="doc-cell-text">{active.architecture[field.key]}</p>
                </div>
              ))}
            </div>
          </div>
        </details>

        <details className={styles.fold} open>
          <summary>the five steps</summary>
          <div className={styles.foldBody}>
            <ol className="doc-steps">
              {active.workflowSteps.map((step, index) => (
                <li key={step}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </details>

        <details className={styles.fold} open>
          <summary>{economics.label}</summary>
          <div className={styles.foldBody}>
            <dl className="doc-econ">
              <div className="doc-econ-row">
                <dt>Monthly gross</dt>
                <dd>{economics.monthlyGrossIllustrative}</dd>
              </div>
              <div className="doc-econ-row">
                <dt>Direct costs</dt>
                <dd>{economics.directCostsIllustrative}</dd>
              </div>
              <div className="doc-econ-row">
                <dt>Founder hours a month</dt>
                <dd>{economics.founderHoursPerMonth}</dd>
              </div>
            </dl>
            <ul className={styles.assumptionList}>
              {economics.assumptions.map((assumption) => (
                <li key={assumption}>{assumption}</li>
              ))}
            </ul>
            <p className={styles.assumptionNote}>{economics.breakevenNote}</p>
          </div>
        </details>

        <details className={styles.fold} open>
          <summary>three ways this fails, and the four checks</summary>
          <div className={`${styles.foldBody} doc-grid-2`}>
            <div>
              <h4 className="doc-cell-label">three ways this fails</h4>
              <DotItems items={active.failureModes} />
            </div>
            <div>
              <h4 className="doc-cell-label">four gate checks</h4>
              <DotItems items={active.humanGateChecklist} />
            </div>
          </div>
        </details>

        <p className="doc-foot mt-6">
          <span>agentic income secrets / stream {active.number}</span>
          <span>updated {SECRETS_PLAYBOOK.updatedAt}</span>
        </p>
      </article>
    </div>
  )
}
