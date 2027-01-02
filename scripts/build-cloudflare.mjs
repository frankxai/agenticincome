// Cloudflare Workers build through vinext. Vercel keeps using `pnpm build`.
import { spawnSync } from 'node:child_process'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

const build = spawnSync('pnpm', ['exec', 'vite', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CLOUDFLARE_BUILD: '1' },
  shell: process.platform === 'win32',
}).status ?? 1
if (build !== 0) process.exit(build)

// Build files are served without running the Worker, so the headers Vercel adds from vercel.json go in _headers.
const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'))
const lines = headers[0].headers.map(({ key, value }) => `  ${key}: ${value}`)
writeFileSync(
  'dist/client/_headers',
  ['/_next/static/*', '  Cache-Control: public, max-age=31536000, immutable', ...lines, ''].join('\n'),
)

// vinext rewrites .next/types/routes.d.ts. The validator an earlier `next build` left there no longer fits it
// and would fail `pnpm type-check`; Next writes a new one on its next build.
rmSync('.next/types/validator.ts', { force: true })
