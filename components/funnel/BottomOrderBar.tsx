'use client'

import { useEffect } from 'react'
import styles from './dossier.module.css'

/**
 * The phone order bar: the total and the next specific action, always in
 * reach while the add-ons are being read. The page adds bottom padding so
 * the bar never covers the last line.
 */
export function BottomOrderBar({
  oneTime,
  monthly,
  actionLabel,
  onAction,
}: {
  oneTime: string
  monthly?: string | null
  actionLabel: string
  onAction: () => void
}) {
  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)')
    const previous = document.body.style.paddingBottom
    const sync = () => {
      document.body.style.paddingBottom = query.matches
        ? 'calc(88px + env(safe-area-inset-bottom))'
        : previous
    }
    sync()
    query.addEventListener('change', sync)
    return () => {
      query.removeEventListener('change', sync)
      document.body.style.paddingBottom = previous
    }
  }, [])

  return (
    <div className={styles.bar} role="group" aria-label="Order summary and next action">
      <div className={styles.barTotals} aria-live="polite">
        <span className={styles.barLabel}>One-time total</span>
        <span className={styles.barValue}>{oneTime}</span>
        {monthly ? <span className={styles.barMonthly}>{monthly} per month</span> : null}
      </div>
      <button type="button" className={styles.barAction} onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  )
}
