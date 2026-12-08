import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelUpgradeClient } from '@/components/FunnelUpgradeClient'

export const metadata: Metadata = {
  title: 'Optional bundle · Agentic Income Secrets',
  description:
    'Review the optional working desk against your current selection, decline it for the lighter two-piece option, and decide on the monthly briefing. Checkout is not connected.',
  robots: { index: false, follow: false },
  openGraph: {
    ...baseOpenGraph,
    title: 'Optional bundle · Agentic Income Secrets',
    description:
      'Add the working desk and the audit trail, or continue with just the playbook. Nothing is charged.',
    url: '/funnel/upgrade',
  },
}

export default function FunnelUpgradePage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <p className="dos-meta">Loading the optional bundle.</p>
        </div>
      }
    >
      <FunnelUpgradeClient />
    </Suspense>
  )
}
