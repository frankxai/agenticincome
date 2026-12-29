'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { withoutHash } from '@/lib/analytics'

/** Tools keep the visitor's own numbers after the # in the address. Page counts never carry them. */
export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={withoutHash} />
      <SpeedInsights beforeSend={withoutHash} />
    </>
  )
}
