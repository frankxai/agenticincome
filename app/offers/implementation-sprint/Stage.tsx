export type StageName = 'plan' | 'words' | 'build' | 'check'

const line = (y: number, w: number, x = 22, h = 4, tone = 'l') => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={2} className={`st-${tone}`} />

/** One page drawn at four points: listed, laid out, built, checked. */
export function Stage({ name }: { name: StageName }) {
  return (
    <svg viewBox="7 7 186 110" className="ps-stage" aria-hidden="true">
      <rect x="8" y="8" width="184" height="108" rx="8" className="st-page" data-draft={name === 'words' ? '' : undefined} />
      {name === 'plan' && <>
        {[28, 48, 68, 88].map((y, i) => <g key={y}><rect x="22" y={y - 3} width="10" height="10" rx="2" className={i < 2 ? 'st-on' : 'st-box'} />{line(y, [112, 84, 126, 70][i], 42)}</g>)}
      </>}
      {name === 'words' && <>
        {line(24, 92, 22, 9, 'w')}{line(38, 66, 22, 9, 'w')}{line(56, 84)}{line(65, 74)}
        <rect x="22" y="82" width="46" height="15" rx="7.5" className="st-box" />
        <rect x="124" y="24" width="54" height="74" rx="4" className="st-box" />
      </>}
      {(name === 'build' || name === 'check') && <>
        {line(24, 92, 22, 9, 'w')}{line(38, 66, 22, 9, 'w')}{line(56, 84)}{line(65, 74)}
        <rect x="22" y="82" width="46" height="15" rx="7.5" className="st-on" />
        <rect x="124" y="24" width="54" height="74" rx="4" className="st-pic" />
        <path d="M124 84l16-20 13 14 9-9 16 17v8a4 4 0 0 1-4 4h-46a4 4 0 0 1-4-4z" className="st-hill" />
      </>}
      {name === 'check' && [[101, 43], [114, 63], [82, 90]].map(([x, y]) => (
        <g key={y} transform={`translate(${x} ${y})`}><circle r="9" className="st-tick" /><path d="M-4 0l3 3 5-6" className="st-mark" /></g>
      ))}
    </svg>
  )
}
