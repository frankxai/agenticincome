import type { ReactNode } from 'react'

/**
 * A ruled note that states what is not true yet. No callout stripe,
 * no icon, no card: a line, a label and a sentence.
 */
export function BoundaryNote({
  label = 'Honest boundary',
  children,
}: {
  label?: string
  children: ReactNode
}) {
  return (
    <div className="boundary-note">
      <span>{label}</span>
      <p>{children}</p>
    </div>
  )
}
