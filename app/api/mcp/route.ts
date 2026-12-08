/** Canonical endpoint: /api/mcp (streamable HTTP). The [transport] segment keeps client-appended paths working. */
export { GET, POST } from './[transport]/route'

// Next.js reads route segment config from this file only. Turbopack rejects a re-exported
// `maxDuration` ("can't recognize the exported maxDuration field"), so declare it here
// with the same value the [transport] segment uses.
export const maxDuration = 60