import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { FunnelFlowClient } from '@/components/FunnelFlowClient'

export const metadata: Metadata = {
  title: 'Agentic Income Secrets Funnel · Core Offer & Skill Add-Ons',
  description:
    'Select the Agentic Income Secrets 6-stream playbook, pair the 14-day Sprint Workbook bump, and configure workspace-built or proposed skill-package add-ons.',
  alternates: { canonical: '/funnel' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Agentic Income Secrets Funnel · Core Offer & Skill Add-Ons',
    description:
      'Self-service value-ladder configurator for Agentic Income Secrets, modular skill packs, and ready-to-connect fulfillment.',
    url: '/funnel',
  },
}

export default function FunnelPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <div className="rounded-2xl border border-border bg-surface/80 p-8 font-mono text-sm text-muted">
            Loading self-service funnel configurator...
          </div>
        </div>
      }
    >
      <FunnelFlowClient />
    </Suspense>
  )
}
