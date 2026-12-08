/**
 * A price in monospace, per DESIGN.md. The note carries the qualifier
 * ("one payment", "per month") so the number never stands alone.
 */
export function PriceLine({
  amount,
  note,
  size = 'md',
}: {
  amount: string
  note?: string
  size?: 'md' | 'sm'
}) {
  return (
    <span className={size === 'sm' ? 'price-line price-line-sm' : 'price-line'}>
      <span className="price-line-amount">{amount}</span>
      {note ? <span className="price-line-note">{note}</span> : null}
    </span>
  )
}
