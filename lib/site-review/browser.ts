import chromium from '@sparticuz/chromium'
import { chromium as playwright, type Browser, type LaunchOptions } from 'playwright-core'

/** What Chromium needs to start and nothing else. The page it opens is a stranger's, so no key of ours is passed on. */
const KEEP = ['PATH', 'HOME', 'TMPDIR', 'LANG', 'LD_LIBRARY_PATH', 'FONTCONFIG_PATH', 'FONTCONFIG_FILE']

export async function launch(options: LaunchOptions = {}): Promise<Browser> {
  const local = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
  const executablePath = local || (await chromium.executablePath())
  const env = Object.fromEntries(KEEP.flatMap((name) => (process.env[name] ? [[name, process.env[name] as string]] : [])))
  // Playwright brings its own headless flags; the packaged build also needs these to run without a sandbox.
  // Its graphics flags are left out: they made each screenshot about four times slower, and WebGL draws without them.
  const args = local ? [] : chromium.args.filter((a) => /^--(no-sandbox|no-zygote|disable-setuid-sandbox|disable-dev-shm-usage)/.test(a))
  return playwright.launch({ headless: true, ...options, executablePath, env, args })
}
