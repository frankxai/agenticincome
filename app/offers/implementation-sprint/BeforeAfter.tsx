/// <reference types="next/image-types/global" />
'use client'

import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import after from './after.webp'
import before from './before.webp'

/** The two pictures are screenshots of this page on a phone. The control is a native range input, so keys and touch both work. */
export function BeforeAfter() {
  const [shown, setShown] = useState(93)
  return (
    <figure className="ps-compare" style={{ '--cut': `${shown}%` } as CSSProperties}>
      <div className="ps-frame">
        <Image src={after} alt="This page after the rebuild: a short headline that says what you get, and one button." sizes="420px" priority />
        <Image src={before} alt="This page before the rebuild: a long product name and a sentence that does not say what you get." sizes="420px" priority className="ps-before" />
        <span className="ps-tag" data-side={shown > 50 ? 'before' : 'after'} aria-hidden="true">{shown > 50 ? 'Before' : 'Now'}</span>
        <span className="ps-handle" aria-hidden="true" />
        <input type="range" min={0} max={100} value={shown} onChange={(event) => setShown(Number(event.target.value))}
          aria-label="Compare this page before and after the rebuild" aria-valuetext={`${shown}% of the old page showing`} />
      </div>
      <figcaption>This page on a phone. Drag to compare.</figcaption>
    </figure>
  )
}
