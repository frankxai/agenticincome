import type { ReactNode } from 'react'

/**
 * The one document enclosure a view is allowed: warm paper, a clipped
 * top-right corner, and a file tab. Everything else on the page is
 * separated by space and rules.
 */
export function DocumentFrame({
  tab,
  note,
  children,
}: {
  tab: string
  note?: string
  children: ReactNode
}) {
  return (
    <div className="doc-frame">
      <span className="doc-frame-fold" aria-hidden="true" />
      <div className="doc-tab">
        <span>{tab}</span>
        {note ? <span>{note}</span> : null}
      </div>
      <div className="doc-body">{children}</div>
    </div>
  )
}
