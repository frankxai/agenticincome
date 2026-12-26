import { htmlToMarkdown, resolveAgentTarget } from '@/lib/agent-ready'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

const SITE = 'https://www.agenticincome.ai'

function markdown(body: string, status = 200, cache = 'no-store') {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': cache,
      Vary: 'Accept',
      // Alternate representation of the canonical HTML page: never index this URL.
      'X-Robots-Tag': 'noindex',
    },
  })
}

function notFound(request: Request, path: string) {
  const body =
    request.method === 'HEAD'
      ? null
      : [
          '# Page not found',
          '',
          `No page exists at \`${path}\`.`,
          '',
          'Use one of these to find the right page:',
          '',
          `- [Sitemap](${SITE}/sitemap.xml)`,
          `- [llms.txt](${SITE}/llms.txt)`,
          `- [Home](${SITE}/)`,
          '',
        ].join('\n')
  const headers = new Headers()
  headers.set('Content-Type', 'text/markdown; charset=utf-8')
  headers.set('Vary', 'Accept')
  headers.set('X-Robots-Tag', 'noindex, nofollow')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Cache-Control', 'private, no-store')
  headers.set('Link', `<${SITE}/llms.txt>; rel="describedby", <${SITE}/sitemap.xml>; rel="sitemap"`)
  return new Response(body, { status: 404, headers })
}

/**
 * The markdown surface. Middleware rewrites here when a request carries
 * Accept: text/markdown. We fetch our own page as HTML with a distinct Accept
 * so this never loops, then distil it.
 *
 * Every fetch target is rebuilt from the request origin with validated,
 * encoded segments. Redirects are passed through and never followed or cached;
 * non-HTML responses pass through with their headers; upstream failures keep
 * their status so agents can retry rather than assuming a missing page.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params
  const url = new URL(request.url)
  // Fetch the canonical site origin, never a host derived from the incoming request.
  const siteOrigin = new URL(site.url).origin
  const target = resolveAgentTarget(siteOrigin, slug, url.search)
  if (!target || target.origin !== siteOrigin) {
    return markdown('# Bad request\n\nThe requested path is not a valid page address.\n', 400)
  }
  const path = target.pathname === '/' ? '/' : target.pathname.replace(/\/+$/, '')
  const privatePrefixes = ['/agent-md', '/api', '/_next', '/.well-known', '/atlas', '/checkout']
  if (privatePrefixes.some((p) => path === p || path.startsWith(`${p}/`))) {
    return notFound(request, path)
  }

  const cookie = request.headers.get('cookie')
  const fetchHeaders: Record<string, string> = { accept: 'text/html', 'user-agent': 'StarlightMarkdown/1.0' }
  if (cookie) fetchHeaders.cookie = cookie
  const res = await fetch(target, {
    headers: fetchHeaders,
    cache: 'no-store',
    redirect: 'manual',
  })
  if (res.status >= 300 && res.status < 400) {
    const headers = new Headers()
    const location = res.headers.get('location')
    if (location) headers.set('Location', location)
    const retryAfter = res.headers.get('retry-after')
    if (retryAfter) headers.set('Retry-After', retryAfter)
    headers.set('Cache-Control', 'no-store')
    // Do not await cancellation: Next tees fetched bodies and an awaited cancel
    // can block until the other branch is read.
    void res.body?.cancel().catch(() => {})
    return new Response(null, { status: res.status, headers })
  }
  if (!res.ok) {
    void res.body?.cancel().catch(() => {})
    if (res.status === 404 || res.status === 410) return notFound(request, path)
    return markdown(
      `# Upstream error\n\nThe page ${path} returned ${res.status}. Retry shortly rather than treating the page as missing.\n`,
      res.status,
    )
  }

  const contentType = res.headers.get('content-type') || ''
  if (!/text\/html/i.test(contentType)) {
    const body = await res.arrayBuffer()
    const headers = new Headers()
    for (const name of ['content-type', 'content-disposition', 'etag', 'last-modified', 'x-robots-tag']) {
      const value = res.headers.get(name)
      if (value) headers.set(name, value)
    }
    headers.set('Cache-Control', 'no-store')
    headers.set('Vary', 'Accept')
    return new Response(body, { status: res.status, headers })
  }

  const html = await res.text()
  const title = (html.match(/<title[^>]*>([^<]{1,200})/i) || [])[1]?.trim() || null
  const md = htmlToMarkdown(html, { title, url: target.toString() })
  const upstreamCache = res.headers.get('cache-control') || ''
  const cache = cookie || /no-store|private/i.test(upstreamCache) ? 'private, no-store' : 'public, max-age=300'

  return markdown(md, 200, cache)
}
