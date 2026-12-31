// Answers /mcp. Everything else on the site is a file, and never comes here: see run_worker_first in wrangler.jsonc.
import { createMcpHandler, localhostAllowedOrigins, originValidationResponse } from '@modelcontextprotocol/server'

import { createServer } from './server'

// The function goes in, not a server: each request gets its own.
const handler = createMcpHandler(createServer, { maxRequestBodySize: 64 * 1024, onerror: (error) => console.error(error.message) })

// public/_headers does not count for what a Worker answers.
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
}

function send(response: Response) {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(HEADERS)) headers.set(name, value)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

export default {
  async fetch(request: Request, env: { ASSETS: { fetch(request: Request): Promise<Response> } }): Promise<Response> {
    const { hostname, origin, pathname } = new URL(request.url)
    // Not reached today. It is here so that a change in wrangler.jsonc cannot take the site down.
    if (pathname !== '/mcp' && pathname !== '/mcp/') return env.ASSETS.fetch(request)

    // Assistants send no Origin. Browsers do, and only this site and tools on someone's own computer may use it from there.
    const rejected = originValidationResponse(request, [hostname, ...localhostAllowedOrigins()])
    if (rejected) return send(rejected)
    if (request.method === 'OPTIONS') return send(new Response(null, { status: 204 }))

    // Someone who opens the address in a browser wants to read about it.
    const accept = request.headers.get('Accept') ?? ''
    if (request.method === 'GET' && accept.includes('text/html') && !accept.includes('text/event-stream')) return Response.redirect(`${origin}/docs/mcp`, 303)

    return send(await handler.fetch(request))
  },
}
