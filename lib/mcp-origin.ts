import { site } from '@/lib/site'

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * The MCP transport requires a server to refuse an invalid `Origin` with 403. Clients
 * that are not browsers send none. A browser page may call from this deployment's own
 * origin, from the public site, or from loopback when the request itself is addressed
 * to loopback (a local run reached as 127.0.0.1 while the server calls itself localhost).
 */
export function isAllowedMcpOrigin(request: Request): boolean {
  const header = request.headers.get('origin')
  if (header === null) return true
  let origin: URL
  try {
    origin = new URL(header)
  } catch {
    return false
  }
  const apex = site.url.replace('://www.', '://')
  if ([new URL(request.url).origin, site.url, apex].includes(origin.origin)) return true
  const host = (request.headers.get('host') ?? '').replace(/:\d+$/, '')
  return LOOPBACK.has(origin.hostname) && LOOPBACK.has(host)
}
