import type { IncomeStreamChapter } from '@/lib/secrets-playbook'
import { DocumentFrame } from './DocumentFrame'

const FIELDS = [
  { label: 'Input', key: 'input' },
  { label: 'Agent work', key: 'agentWork' },
  { label: 'Human approval', key: 'humanGate' },
  { label: 'Buyer artifact', key: 'customerOutput' },
] as const

function MetaRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="doc-meta-row">
      <dt className="doc-meta-label">{label}</dt>
      <dd className={mono ? 'doc-meta-value is-mono' : 'doc-meta-value'}>{value}</dd>
    </div>
  )
}

function DotList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 grid gap-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-[0.9rem] leading-relaxed text-[#2f281f]">
          <span aria-hidden="true" className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-[#8a7a60]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * One chapter of the playbook, rendered as a real document.
 * plate: the closed folder on the hero, title and the fields you check first.
 * chapter: the open page, the whole chapter as it ships.
 */
export function ChapterSpecimen({
  chapter,
  variant = 'chapter',
  title,
  tab,
  note,
}: {
  chapter: IncomeStreamChapter
  variant?: 'plate' | 'chapter'
  /** The public, sentence-case chapter name. Falls back to the source title. */
  title?: string
  tab?: string
  note?: string
}) {
  const name = title ?? chapter.title
  const economics = chapter.scenarioEconomics

  if (variant === 'plate') {
    return (
      <DocumentFrame tab={tab ?? `stream ${chapter.number} / ${chapter.id}.md`} note={note ?? 'specimen'}>
        <span className="doc-number">stream {chapter.number}</span>
        <p className="doc-title">{name}</p>
        <p className="doc-sub">{chapter.subtitle}</p>
        <dl className="doc-meta">
          <MetaRow label="time to first dollar" value={chapter.timeToFirstDollar} />
          <MetaRow label="maintenance floor" value={chapter.maintenanceFloor} />
          <MetaRow label="price band" value={chapter.priceBand} mono />
        </dl>
        <div className="doc-grid-2 mt-4">
          <div className="doc-cell">
            <span className="doc-cell-label">01 input</span>
            <p className="doc-cell-text">{chapter.architecture.input}</p>
          </div>
          <div className="doc-cell">
            <span className="doc-cell-label">03 human approval</span>
            <p className="doc-cell-text">{chapter.architecture.humanGate}</p>
          </div>
        </div>
        <div className="doc-foot mt-4">
          <span>{chapter.workflowSteps.length} steps, {chapter.humanGateChecklist.length} gate checks</span>
          <span>opened below</span>
        </div>
      </DocumentFrame>
    )
  }

  return (
    <div className="doc-page">
      <div className="doc-page-head">
        <div>
          <span className="doc-number">stream {chapter.number} of 06</span>
          <h2 className="doc-title">{name}</h2>
        </div>
        <span className="doc-annot">specimen chapter</span>
      </div>

      <p className="doc-sub">{chapter.subtitle}</p>

      <dl className="doc-meta">
        <MetaRow label="time to first dollar" value={chapter.timeToFirstDollar} />
        <MetaRow label="maintenance floor" value={chapter.maintenanceFloor} />
        <MetaRow label="price band" value={chapter.priceBand} mono />
      </dl>

      <p className="doc-sub mt-4">{chapter.mechanism}</p>

      <h3 className="doc-cell-label mt-6">the four fields</h3>
      <div className="doc-grid-2 mt-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="doc-cell">
            <span className="doc-cell-label">{field.label}</span>
            <p className="doc-cell-text">{chapter.architecture[field.key]}</p>
          </div>
        ))}
      </div>

      <h3 className="doc-cell-label mt-6">the five steps</h3>
      <ol className="doc-steps mt-2">
        {chapter.workflowSteps.map((step, index) => (
          <li key={step}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <h3 className="doc-cell-label mt-6">{economics.label}</h3>
      <dl className="doc-econ mt-1">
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
      <ul className="mt-2 grid gap-1">
        {economics.assumptions.map((assumption) => (
          <li key={assumption} className="doc-assumption">
            {assumption}
          </li>
        ))}
      </ul>
      <p className="doc-assumption">{economics.breakevenNote}</p>

      <div className="doc-grid-2 mt-6">
        <div>
          <h3 className="doc-cell-label">three ways this fails</h3>
          <DotList items={chapter.failureModes} />
        </div>
        <div>
          <h3 className="doc-cell-label">four gate checks</h3>
          <DotList items={chapter.humanGateChecklist} />
        </div>
      </div>

      <div className="doc-foot mt-6">
        <span>agentic income secrets / stream {chapter.number}</span>
        <span>the other five chapters ship with the playbook</span>
      </div>
    </div>
  )
}
