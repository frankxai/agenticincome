// Cloudflare build only (`pnpm build:cloudflare`). Vercel keeps using `next build`.
import { fileURLToPath } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import mdx from '@mdx-js/rollup'
import vinext from 'vinext'
import { defineConfig, type Plugin } from 'vite'

const stub = (name: string) => fileURLToPath(new URL(`./cloudflare/stubs/${name}.ts`, import.meta.url))

const appFolder = fileURLToPath(new URL('./app/', import.meta.url))

const replaced: Record<string, string> = {
  '@/lib/site-review/run': stub('site-review-run'),
  '@vercel/analytics': stub('vercel-insights'),
  '@vercel/analytics/next': stub('vercel-insights'),
  '@vercel/speed-insights/next': stub('vercel-insights'),
}

const forWorkers: Plugin = {
  name: 'agenticincome:workers-replacements',
  enforce: 'pre',
  resolveId(source) {
    return replaced[source]
  },
  transform(code, id) {
    if (!id.startsWith(appFolder)) return
    const changed = code
      // Node built-ins never reach resolveId in a Workers build, so the import itself is rewritten.
      .replace(/from 'node:fs(\/promises)?'/g, `from ${JSON.stringify(stub('files'))}`)
      // Workers throws on `redirect: 'error'` before anything is sent, which would fail every sign-up. With 'manual'
      // a hook that redirects answers 3xx, which is not `ok`, so the route still reports a failure.
      .replace(/redirect: 'error'/g, "redirect: 'manual'")
    return changed === code ? undefined : { code: changed, map: null }
  },
}

export default defineConfig({
  define: { 'process.env.CLOUDFLARE_BUILD': JSON.stringify('1') },
  plugins: [
    forWorkers,
    // mdx-components.tsx is a Next.js convention, so the compiler has to be told about it here.
    { enforce: 'pre', ...mdx({ include: /\.mdx$/, providerImportSource: fileURLToPath(new URL('./mdx-components.tsx', import.meta.url)) }) },
    // No prerender: offer, delivery and review pages show whether checkout is open from the Worker's own
    // variables. Rendered during the build they would freeze whatever the build machine had set.
    vinext(),
    cloudflare({ viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] } }),
  ],
  environments: {
    rsc: {
      build: {
        rolldownOptions: {
          output: {
            // Workbench pages import offer-brief.css and then override it. vinext links a shared stylesheet
            // after the page's own, which reverses that. One file keeps the order the pages ask for.
            codeSplitting: { groups: [{ name: 'workbench-styles', test: /\/app\/workbench\/.*\.css$/ }] },
          },
        },
      },
    },
  },
})
