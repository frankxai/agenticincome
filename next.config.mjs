import createMDX from '@next/mdx'

// Datadog RUM (lib/datadog-rum-config.ts). CSP admits Datadog only when both public RUM
// identifiers are set, keeping unconfigured deploys byte-for-byte identical.
const DATADOG_RUM_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_DD_RUM_APPLICATION_ID?.trim() &&
    process.env.NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN?.trim(),
)
const DATADOG_RUM_SCRIPT_SUFFIX = DATADOG_RUM_ENABLED
  ? ' https://www.datadoghq-browser-agent.com'
  : ''
const DATADOG_RUM_CONNECT_SUFFIX = DATADOG_RUM_ENABLED
  ? ' https://browser-intake-datadoghq.eu https://*.browser-intake-datadoghq.eu'
  : ''

// Cloudflare Web Analytics. Cloudflare adds this script at its edge because the domain is proxied there,
// and the script sends its counts to /cdn-cgi/rum on this same domain, so connect-src stays as it is.
const CLOUDFLARE_ANALYTICS = ' https://static.cloudflareinsights.com'

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${CLOUDFLARE_ANALYTICS}${DATADOG_RUM_SCRIPT_SUFFIX}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self' https://*.vercel-insights.com${DATADOG_RUM_CONNECT_SUFFIX}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // scripts/build-cloudflare.mjs sets CLOUDFLARE_BUILD; Vercel never does. There every page is rendered on
  // request, and this keeps titles and descriptions in <head> for all visitors, as in the prerendered pages.
  ...(process.env.CLOUDFLARE_BUILD === '1' ? { htmlLimitedBots: /.*/ } : {}),
  pageExtensions: ['ts', 'tsx', 'mdx'],
  experimental: { mdxRs: true },
  outputFileTracingIncludes: {
    '/api/mcp/[transport]': ['./knowledge/*.md', './public/downloads/*.md'],
    '/api/mcp': ['./knowledge/*.md', './public/downloads/*.md'],
    '/atlas': ['./vault/atlas.html'],
    // The packaged browser, its driver and the accessibility rules are read from disk while a review runs.
    '/api/site-review': [
      './node_modules/@sparticuz/chromium/bin/**',
      './node_modules/playwright-core/*.json',
      './node_modules/playwright-core/lib/**',
      './node_modules/axe-core/axe.min.js',
    ],
  },
  // These kits became free on 30 December 2026. Their old delivery pages now lead to the download.
  async redirects() {
    return ['claims-guard-pack', 'abos-pack-bundle', 'vibe-os-pack'].map((slug) => ({
      source: `/delivery/${slug}`, destination: `/offers/${slug}`, permanent: false,
    }))
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
          { key: 'Vary', value: 'Accept' },
        ],
      },
      // The gate catalog's completion claim is verifiable only if these two static resources can be
      // read from another origin. Scoped to the exact paths the catalog advertises, nothing wider.
      {
        source: '/schemas/gate-catalog-v1.json',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
      {
        source: '/downloads/agentic-income-starter-kit.md',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
    ]
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
