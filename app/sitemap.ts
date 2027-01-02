import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'
import { posts } from '@/lib/posts'
import { offers } from '@/lib/offers'

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/plan', '/workbench', '/workbench/offer-brief', '/workbench/quote-review', '/workbench/app-builder-cost', '/workbench/site-review', '/workbench/paid-community', '/mcp', '/blog', '/tools', '/offers', '/offers/blueprint/chapter', '/trust', '/challenge', '/disclosure', '/design', '/start', '/privacy', '/build', '/build/request-to-quote', '/operate', '/proof', '/pack'].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }))
  const postRoutes = posts.map((p) => ({
    url: `${site.url}/blog/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))
  const offerRoutes = offers.map((offer) => ({
    url: `${site.url}/offers/${offer.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }))
  return [...routes, ...postRoutes, ...offerRoutes]
}
