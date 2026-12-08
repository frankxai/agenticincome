import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelUpgradeClient } from '@/components/FunnelUpgradeClient'

export const metadata: Metadata = {
  title: 'Self-Service Upgrades · Agentic Income Secrets Funnel',
  description:
    'Review optional Operating Suite bundle upgrades, lighter downsell options, and monthly intelligence continuity before viewing your fulfillment desk.',
  robots: { index: false, follow: false },
  openGraph: {
    ...baseOpenGraph,
    title: 'Self-Service Upgrades · Agentic Income Secrets Funnel',
    description: 'Step 2 self-service upgrade flow for Agentic Income Secrets.',
    url: '/funnel/upgrade',
  },
}

export default function FunnelUpgradePage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <div className="rounded-2xl border border-border bg-surface/80 p-8 font-mono text-sm text-muted">
            Loading upgrade options...
          </div>
        </div>
      }
    >
      <FunnelUpgradeClient />
    </Suspense>
  )
}
