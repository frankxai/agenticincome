import handler from 'vinext/server/fetch-handler'
import vercel from '../vercel.json'

type Handler = { fetch(request: Request, env: unknown, ctx: unknown): Response | Promise<Response> }

const worker = {
  async fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> {
    // Rate limits and visitor counts read the first x-forwarded-for entry. Vercel overwrites that
    // header; Cloudflare appends to whatever the visitor sent. Only cf-connecting-ip can be trusted.
    const headers = new Headers(request.headers)
    const visitor = headers.get('cf-connecting-ip')
    if (visitor) headers.set('x-forwarded-for', visitor)
    else headers.delete('x-forwarded-for')
    const answer = await (handler as Handler).fetch(new Request(request, { headers }), env, ctx)

    // Vercel adds these from vercel.json on top of next.config. cloudflare/_headers covers /_next/static.
    const response = new Response(answer.body, answer)
    for (const { key, value } of vercel.headers[0].headers) response.headers.set(key, value)
    return response
  },
}

export default worker
