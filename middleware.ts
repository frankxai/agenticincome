import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Agent content negotiation. A request that asks for markdown gets markdown for
 * every page on the site, without a second copy of any content existing.
 * Skips Next internals, API routes, discovery routes, the markdown route itself,
 * non-GET/HEAD requests and paths that look like files.
 */
function acceptsMarkdown(header: string): boolean {
  let mdQ = 0
  let mdIndex = Infinity
  let htmlQ = 0
  let htmlIndex = Infinity
  header.split(',').forEach((raw, index) => {
    const [type, ...params] = raw.trim().toLowerCase().split(';')
    const qMatch = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
    const q = qMatch ? Number(qMatch.slice(2)) : 1
    if (!Number.isFinite(q) || q <= 0) return
    if (type === 'text/markdown') {
      if (q > mdQ || (q === mdQ && index < mdIndex)) {
        mdQ = q
        mdIndex = index
      }
    } else if (type === 'text/html') {
      if (q > htmlQ || (q === htmlQ && index < htmlIndex)) {
        htmlQ = q
        htmlIndex = index
      }
    }
  })
  if (mdQ <= 0) return false
  if (htmlQ <= 0) return true
  return mdQ !== htmlQ ? mdQ > htmlQ : mdIndex < htmlIndex
}

function varyByAccept(response: NextResponse): NextResponse {
  const vary = response.headers.get('vary')
  if (!vary) response.headers.set('vary', 'Accept')
  else if (!/\baccept\b/i.test(vary)) response.headers.set('vary', `${vary}, Accept`)
  return response
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const accept = request.headers.get('accept') || ''
  const eligible =
    (request.method === 'GET' || request.method === 'HEAD') &&
    !pathname.startsWith('/_next') &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/agent-md') &&
    !pathname.startsWith('/.well-known') &&
    !pathname.startsWith('/atlas') &&
    !pathname.startsWith('/checkout') &&
    !/\.[a-z0-9]{2,5}$/i.test(pathname)

  if (eligible && acceptsMarkdown(accept)) {
    const url = request.nextUrl.clone()
    url.pathname = `/agent-md${pathname === '/' ? '' : pathname}`
    url.search = search
    return varyByAccept(NextResponse.rewrite(url))
  }
  if (eligible) return varyByAccept(NextResponse.next())
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

export { acceptsMarkdown, varyByAccept }
