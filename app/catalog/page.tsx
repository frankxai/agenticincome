import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { CatalogExplorerClient } from '@/components/CatalogExplorerClient'

export const metadata: Metadata = {
  title: 'Offer index · Agentic Income',
  description:
    'Every artifact on the Agentic Income ladder, with who it is for, what is inside, whether it is built or proposed, and what it costs. Checkout is not connected.',
  alternates: { canonical: '/catalog' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Offer index · Agentic Income',
    description:
      'Inspect the built packs, the proposed builds and the two free routes before adding anything to a preview order.',
    url: '/catalog',
  },
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <p className="dos-meta">Loading the offer index.</p>
        </div>
      }
    >
      <CatalogExplorerClient />
    </Suspense>
  )
}
