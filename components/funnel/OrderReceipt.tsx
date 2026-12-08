import { formatCents, getFunnelItem } from '@/lib/funnel-catalog'
import type { OrderSummary } from '@/lib/checkout-adapter'
import styles from './dossier.module.css'

function supersededName(id: string) {
  return getFunnelItem(id)?.name ?? id
}

/**
 * The receipt, not a total: every line shows what is charged, what is
 * included at no extra charge, and the two totals stay apart. Nothing here
 * prints a combined "amount due" number.
 */
export function OrderReceipt({
  summary,
  showMonthly = false,
  sprintInterest = false,
}: {
  summary: OrderSummary
  showMonthly?: boolean
  sprintInterest?: boolean
}) {
  return (
    <>
      <ul className={styles.receipt} aria-label="Selected items">
        {summary.lineItems.map((line) => {
          const superseded = Boolean(line.supersededBy)
          return (
            <li
              key={line.id}
              className={styles.receiptRow}
              data-superseded={superseded ? 'true' : 'false'}
            >
              <span>
                <span className={styles.receiptName}>{line.name}</span>
                <span className={styles.receiptNote}>
                  {superseded
                    ? `Included in ${supersededName(line.supersededBy ?? '')}`
                    : line.interval === 'month'
                      ? 'per month'
                      : 'one-time'}
                </span>
              </span>
              <span className={styles.receiptPrice}>
                {superseded ? '$0' : formatCents(line.chargedCents, line.interval)}
              </span>
            </li>
          )
        })}
      </ul>

      <div className={styles.totals}>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>One-time total</span>
          <span className={styles.totalValue}>{summary.formattedOneTimeSubtotal}</span>
        </div>
        {showMonthly ? (
          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>Monthly total</span>
            <span className={styles.totalValueMonthly}>{summary.formattedMonthlyRecurring}</span>
          </div>
        ) : null}
        <p className={styles.totalNote}>
          Catalogue prices. Nothing is charged in this preview.
        </p>
        {showMonthly && sprintInterest ? (
          <p className={styles.totalNote}>
            Scoped sprint interest: no charge, and no line in either total.
          </p>
        ) : null}
      </div>
    </>
  )
}
