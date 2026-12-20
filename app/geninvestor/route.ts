// Fixed targets keep account details and campaign parameters out of the research URL.
export const dynamic = 'force-dynamic'

export function GET() {
  const origin =
    process.env.VERCEL_ENV === 'preview'
      ? 'https://geninvestor-research-kbrrlc0hz-starlight-intelligence.vercel.app'
      : 'https://geninvestor-research.vercel.app'

  return new Response(null, {
    status: 307,
    headers: {
      Location: origin + '/coverage.html#top',
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex',
    },
  })
}
