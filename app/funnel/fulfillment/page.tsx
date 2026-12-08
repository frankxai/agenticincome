import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelFulfillmentClient } from '@/components/FunnelFulfillmentClient'

export const metadata: Metadata = {
  title: 'Fulfillment Desk · Agentic Income Secrets',
  description:
    'Ready-to-connect order manifest, interactive 6-stream Agentic Income Secrets reader, unlocked skill package specifications, and Markdown/JSON export.',
  robots: { index: false, follow: false },
  openGraph: {
    ...baseOpenGraph,
    title: 'Fulfillment Desk · Agentic Income Secrets',
    description:
      'Interactive 6-stream Agentic Income Secrets playbook reader and staged order manifest.',
    url: '/funnel/fulfillment',
  },
}

export default function FunnelFulfillmentPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <div className="rounded-2xl border border-border bg-surface/80 p-8 font-mono text-sm text-muted">
            Loading fulfillment desk...
          </div>
        </div>
      }
    >
      <FunnelFulfillmentClient />
    </Suspense>
  )
}
