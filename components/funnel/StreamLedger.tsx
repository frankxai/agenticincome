export type StreamLedgerRow = {
  number: string
  title: string
  promise: string
  artifact: string
  maintenance: string
  time: string
  price: string
  href: string
}

const COLUMNS = ['stream', 'first artifact', 'maintenance', 'time to first dollar', 'price band'] as const

/**
 * Six streams as six horizontal rows, not six cards. Desktop reads across
 * five columns; under 900px each row becomes a labelled block, so nothing
 * is hidden behind a horizontal scroll or a hover.
 */
export function StreamLedger({
  rows,
  label = 'Six streams compared',
}: {
  rows: readonly StreamLedgerRow[]
  label?: string
}) {
  return (
    <div className="stream-ledger" aria-label={label}>
      <div className="stream-head" aria-hidden="true">
        {COLUMNS.map((column) => (
          <span key={column}>{column}</span>
        ))}
        <span />
      </div>
      {rows.map((row) => (
        <a key={row.href} className="stream-row" href={row.href}>
          <span className="stream-cell">
            <span className="stream-title">
              <b>{row.number}</b>
              {row.title}
            </span>
            <span className="stream-promise">{row.promise}</span>
          </span>
          <span className="stream-cell">
            <span className="stream-label">First artifact</span>
            <span>{row.artifact}</span>
          </span>
          <span className="stream-cell">
            <span className="stream-label">Maintenance</span>
            <span>{row.maintenance}</span>
          </span>
          <span className="stream-cell">
            <span className="stream-label">Time to first dollar</span>
            <span>{row.time}</span>
          </span>
          <span className="stream-cell is-price">
            <span className="stream-label">Price band</span>
            <span>{row.price}</span>
          </span>
          <span className="stream-arrow" aria-hidden="true">
            &rarr;
          </span>
        </a>
      ))}
    </div>
  )
}
