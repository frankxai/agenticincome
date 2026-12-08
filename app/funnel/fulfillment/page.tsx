import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelFulfillmentClient } from '@/components/FunnelFulfillmentClient'

export const metadata: Metadata = {
  title: 'Preview order · Agentic Income Secrets',
  description:
    'The order you assembled, the files that exist today, and the six-chapter reader. No purchase or payment was recorded.',
  robots: { index: false, follow: false },
  openGraph: {
    ...baseOpenGraph,
    title: 'Preview order · Agentic Income Secrets',
    description:
      'A prepared preview order with the playbook reader, a Markdown bundle and a JSON manifest. Nothing is charged.',
    url: '/funnel/fulfillment',
  },
}

export default function FunnelFulfillmentPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <p className="dos-meta">Loading the preview order.</p>
        </div>
      }
    >
      <FunnelFulfillmentClient />
    </Suspense>
  )
}
