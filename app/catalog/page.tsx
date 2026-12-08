import type { Metadata } from 'next'
import { Suspense } from 'react'
import { baseOpenGraph } from '@/lib/open-graph'
import { CatalogExplorerClient } from '@/components/CatalogExplorerClient'

export const metadata: Metadata = {
  title: 'Offer & Skill-Package Catalog · Agentic Income',
  description:
    'Explore the full Agentic Income Value Ladder separating workspace-built skill packages and operating desks from proposed next builds.',
  alternates: { canonical: '/catalog' },
  openGraph: {
    ...baseOpenGraph,
    title: 'Offer & Skill-Package Catalog · Agentic Income',
    description:
      'Filter existing workspace-built assets, proposed next builds, and modular skill-package add-ons.',
    url: '/catalog',
  },
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16">
          <div className="rounded-2xl border border-border bg-surface/80 p-8 font-mono text-sm text-muted">
            Loading offer and skill-package catalog...
          </div>
        </div>
      }
    >
      <CatalogExplorerClient />
    </Suspense>
  )
}
