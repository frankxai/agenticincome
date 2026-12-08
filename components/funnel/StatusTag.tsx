import type { ReactNode } from 'react'

/**
 * The dossier stamp. Four honest states, sentence case, no pill radius.
 * specimen: something a reader can inspect right now.
 * proposed: written or planned, not a file you can download today.
 * included: part of the purchase, no separate charge.
 * closed: a boundary that is not connected yet.
 */
export type StatusState = 'specimen' | 'proposed' | 'included' | 'closed'

const DEFAULT_LABEL: Record<StatusState, string> = {
  specimen: 'on this page',
  proposed: 'proposed',
  included: 'included',
  closed: 'not connected',
}

export function StatusTag({
  state,
  children,
}: {
  state: StatusState
  children?: ReactNode
}) {
  return (
    <span className="status-tag" data-state={state}>
      {children ?? DEFAULT_LABEL[state]}
    </span>
  )
}
