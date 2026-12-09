/** Canonical endpoint: /api/mcp (streamable HTTP). The [transport] segment keeps client-appended paths working. */
export { GET, POST } from './[transport]/route'

// Declared here on purpose: Next.js rejects a re-exported `maxDuration`
// ("can't recognize the exported maxDuration field in route. It mustn't be
// reexported"), so the value is duplicated rather than forwarded. The transport
// route keeps its own copy for the /api/mcp/[transport] path.
export const maxDuration = 60
