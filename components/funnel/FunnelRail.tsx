import Link from 'next/link'
import styles from './dossier.module.css'

const STEPS = [
  { step: 1, label: 'Offer', href: '/funnel' },
  { step: 2, label: 'Optional bundle', href: '/funnel/upgrade' },
  { step: 3, label: 'Delivery', href: '/funnel/fulfillment' },
] as const

function withOrder(href: string, token?: string) {
  return token ? `${href}?order=${encodeURIComponent(token)}` : href
}

/**
 * One rail for the whole order, three named steps. The current step is a
 * span with aria-current; earlier steps are links back. Later steps are not
 * links, because the order state has not been decided yet.
 */
export function FunnelRail({
  current,
  token,
}: {
  current: 1 | 2 | 3
  token?: string
}) {
  return (
    <nav className={styles.rail} aria-label="Order progress">
      <ol className={styles.railList}>
        {STEPS.map((item) => {
          const isCurrent = item.step === current
          const content = (
            <>
              <span className={styles.railNum}>{String(item.step).padStart(2, '0')}</span>
              <span className={styles.railLabel}>{item.label}</span>
            </>
          )

          return (
            <li
              key={item.step}
              className={styles.railItem}
              data-current={isCurrent ? 'true' : 'false'}
            >
              {item.step < current ? (
                <Link href={withOrder(item.href, token)} className={styles.railStep}>
                  {content}
                </Link>
              ) : (
                <span
                  className={styles.railStep}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <p className={`dos-meta ${styles.railMeta}`}>Preview order. No payment recorded.</p>
    </nav>
  )
}
