/// <reference types="vite/client" />
// Workers has no project folder to read from. The Cloudflare build points the `node:fs` imports of
// the route handlers here, and the files they read are placed in the bundle as text.
const files = import.meta.glob<string>(
  ['/knowledge/*.md', '/public/downloads/agentic-income-starter-kit.md', '/vault/atlas.html'],
  { query: '?raw', import: 'default', eager: true },
)

function find(path: string): string {
  const name = Object.keys(files).find((key) => path.replace(/\/{2,}/g, '/').endsWith(key))
  if (!name) throw new Error(`ENOENT: ${path} is not part of the Cloudflare build`)
  return files[name]
}

export function readFileSync(path: string, encoding: 'utf8'): string
export function readFileSync(path: string): Buffer
export function readFileSync(path: string, encoding?: 'utf8'): string | Buffer {
  return encoding ? find(path) : Buffer.from(find(path), 'utf8')
}

export const readFile = async (path: string, encoding?: 'utf8') =>
  encoding ? readFileSync(path, encoding) : readFileSync(path)
