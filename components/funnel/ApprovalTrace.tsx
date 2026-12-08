export type TraceNode = {
  label: string
  detail: string
}

const TONES = ['input', 'agent', 'human', 'artifact'] as const

/**
 * The signature motif: Input -> Agent work -> Human approval -> Buyer artifact.
 * Numbered nodes on one thin rule, horizontal on desktop, a vertical spine on
 * mobile. Cyan marks agent work, gold interrupts at the human gate, and emerald
 * closes the trace only when the artifact exists. When it does not, the last
 * node is drawn open and dashed on purpose.
 */
export function ApprovalTrace({
  nodes,
  closed = false,
  caption,
  label = 'Approval trace',
}: {
  nodes: readonly TraceNode[]
  closed?: boolean
  caption?: string
  label?: string
}) {
  return (
    <div>
      <ol className="trace" aria-label={label}>
        {nodes.map((node, index) => {
          const tone = TONES[Math.min(index, TONES.length - 1)]
          const isArtifact = tone === 'artifact'
          return (
            <li
              key={node.label}
              className="trace-node"
              data-tone={tone}
              data-state={isArtifact ? (closed ? 'closed' : 'open') : undefined}
            >
              <span className="trace-dot" aria-hidden="true" />
              <span className="trace-label">{node.label}</span>
              <span className="trace-detail">{node.detail}</span>
            </li>
          )
        })}
      </ol>
      {caption ? <p className="trace-caption">{caption}</p> : null}
    </div>
  )
}
