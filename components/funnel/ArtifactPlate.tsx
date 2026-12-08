import { DocumentFrame } from './DocumentFrame'

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="doc-meta-row">
      <dt className="doc-meta-label">{label}</dt>
      <dd className="doc-meta-value">{value}</dd>
    </div>
  )
}

/**
 * The plate: one artifact closed back into a folder, so the index can be
 * inspected as a document rather than scanned as a card. Only ever rendered
 * inside an expanded row, never repeated across the page.
 */
export function ArtifactPlate({
  tab,
  note,
  kicker,
  title,
  sub,
  rows,
  footLeft,
  footRight,
}: {
  tab: string
  note: string
  kicker: string
  title: string
  sub: string
  rows: readonly { label: string; value: string }[]
  footLeft: string
  footRight: string
}) {
  return (
    <DocumentFrame tab={tab} note={note}>
      <span className="doc-number">{kicker}</span>
      <p className="doc-title">{title}</p>
      <p className="doc-sub">{sub}</p>
      <dl className="doc-meta">
        {rows.map((row) => (
          <MetaRow key={row.label} label={row.label} value={row.value} />
        ))}
      </dl>
      <p className="doc-foot mt-4">
        <span>{footLeft}</span>
        <span>{footRight}</span>
      </p>
    </DocumentFrame>
  )
}
