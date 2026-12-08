import type { ReactNode } from 'react'

/**
 * A page section separated by space and a rule. No border box, no card.
 * The marker is a two-part annotation ("03" plus a lowercase phrase) in the
 * same voice as the homepage scene markers.
 */
export function FunnelSection({
  id,
  marker,
  markerLabel,
  title,
  lede,
  first = false,
  children,
}: {
  id: string
  marker: string
  markerLabel: string
  title: string
  lede?: ReactNode
  first?: boolean
  children: ReactNode
}) {
  const headingId = `${id}-title`
  return (
    <section
      id={id}
      className={first ? 'dos-section dos-section-first' : 'dos-section'}
      aria-labelledby={headingId}
    >
      <div className="dos-head">
        <p className="dos-mark">
          <span>{marker}</span>
          <i aria-hidden="true" />
          <span>{markerLabel}</span>
        </p>
        <h2 id={headingId} className="dos-title">
          {title}
        </h2>
        {lede ? <p className="dos-lede">{lede}</p> : null}
      </div>
      <div className="mt-7 sm:mt-9">{children}</div>
    </section>
  )
}
