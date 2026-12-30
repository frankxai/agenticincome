/// <reference types="next/image-types/global" />
import Image from 'next/image'
import after from './after.webp'
import before from './before.webp'

/** Both pictures are screenshots of this page on a phone. Retake after.webp when the first screen changes. */
export function BeforeAfter() {
  return (
    <div className="ps-compare">
      <figure>
        <Image src={before} alt="The old page: a long product name, Revenue System Implementation Sprint, and a sentence that does not say what you get." sizes="240px" priority />
        <figcaption>This page before</figcaption>
      </figure>
      <figure data-now="">
        <Image src={after} alt="The page now: a short headline that says what you get, one button and the price." sizes="240px" priority />
        <figcaption>This page now</figcaption>
      </figure>
    </div>
  )
}
