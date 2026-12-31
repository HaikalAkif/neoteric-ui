import { readFileSync } from 'node:fs'

import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { expect, test } from '@playwright/test'

import { pages } from '../src/docs/content'

// What assistants get from the MCP server, and that the site beside it stays as it was.
// MCP_URL=https://…/mcp tests one that is online.

const ADDRESS = process.env.MCP_URL ?? 'http://127.0.0.1:5199/mcp'
const VERSION = JSON.parse(readFileSync('package.json', 'utf8')).version as string
const NAMES = pages.flatMap((page) => page.item ?? [])
const NEW = '2026-07-28'
const MODES = ['legacy', 'auto', { pin: NEW }] as const

const post = (body: unknown, headers: Record<string, string> = {}, address = ADDRESS) =>
  fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
const ask = (method: string, params: unknown = {}) => ({ jsonrpc: '2.0', id: 1, method, params })
/** The older protocols answer as one event. */
const read = async (response: Response) => {
  const text = await response.text()
  return JSON.parse(/^data: (.*)$/m.exec(text)?.[1] ?? text)
}
async function connect(mode: (typeof MODES)[number] = 'auto') {
  const client = new Client({ name: 'tests', version: '1.0.0' }, { versionNegotiation: { mode } })
  const transport = new StreamableHTTPClientTransport(new URL(ADDRESS))
  await client.connect(transport)
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const answer = await client.callTool({ name: `neoteric_${name}`, arguments: args })
    const [part] = answer.content as { type: string; text: string }[]
    expect(part.type).toBe('text')
    // More than this fills the head of an assistant with one answer.
    expect(part.text.length).toBeLessThan(16_000)
    return { text: part.text, failed: !!answer.isError }
  }
  return { client, transport, call }
}
const found = (text: string) => [...text.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1])

test.describe('the address', () => {
  test('older protocols work without a session', async () => {
    const hello = await post(ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'tests', version: '1' } }))
    expect(hello.status).toBe(200)
    expect(hello.headers.get('mcp-session-id')).toBeNull()
    expect(hello.headers.get('x-robots-tag')).toBe('noindex')
    expect((await read(hello)).result.serverInfo).toMatchObject({ name: 'neoteric-ui', version: VERSION })
    // Any server that answers knows as much as the one that said hello.
    for (const headers of [{}, { 'Mcp-Session-Id': 'made-up' }] as Record<string, string>[]) expect((await read(await post(ask('tools/list'), headers))).result.tools).toHaveLength(3)
    expect((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202)
    expect((await read(await post(ask('tools/list'), {}, `${ADDRESS}/`))).result.tools).toHaveLength(3)
  })

  test('what is not right is refused in a way that can be read', async () => {
    expect((await post('')).status).toBe(400)
    expect((await post('{')).status).toBe(400)
    expect((await post(ask('tools/list'), { 'Content-Type': 'text/plain' })).status).toBe(415)
    expect((await post(ask('tools/list'), { Accept: 'application/json' })).status).toBe(406)
    expect((await post(ask('tools/call', { name: 'neoteric_get_component', arguments: { name: 'a'.repeat(100_000) } }))).status).toBe(413)
    for (const method of ['no/such', 'resources/list', 'prompts/list']) expect((await read(await post(ask(method)))).error.code, method).toBe(-32601)
    expect((await read(await post(ask('tools/call', { name: 'nothing', arguments: {} })))).error.code).toBe(-32602)
    for (const method of ['GET', 'DELETE', 'PUT']) {
      const answer = await fetch(ADDRESS, { method, headers: { Accept: 'text/event-stream' } })
      expect(answer.status, method).toBe(405)
      expect(answer.headers.get('allow'), method).toContain('POST')
    }
  })

  test('other websites may not use it through their visitors', async () => {
    for (const origin of ['https://example.com', 'null', 'chrome-extension://abc']) expect((await post(ask('tools/list'), { Origin: origin })).status, origin).toBe(403)
    for (const origin of ['http://localhost:6274', new URL(ADDRESS).origin]) expect((await post(ask('tools/list'), { Origin: origin })).status, origin).toBe(200)
    const before = await fetch(ADDRESS, { method: 'OPTIONS', headers: { Origin: 'http://localhost:6274', 'Access-Control-Request-Method': 'POST' } })
    expect(before.status).toBe(204)
    expect(before.headers.get('access-control-allow-origin')).toBe('*')
  })

  test('a person who opens it comes to the docs', async ({ page }) => {
    await page.goto(ADDRESS)
    await expect(page).toHaveURL(/\/docs\/mcp$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('MCP server')
  })

  test('nothing else on the site goes through it', async () => {
    const at = (path: string, init?: RequestInit) => fetch(new URL(path, ADDRESS), { redirect: 'manual', ...init })
    for (const path of ['/nope', '/docs/nope', '/mcpx', '/mcp/x', '/MCP']) {
      const answer = await at(path)
      expect(answer.status, path).toBe(404)
      expect(await answer.text(), path).toContain('Page not found')
    }
    expect((await at('/nope', { method: 'POST' })).status).toBe(405)
    expect((await at('/docs/')).status).toBe(307)
    expect((await at('/docs/glass-dock')).headers.get('x-frame-options')).toBe('SAMEORIGIN')
    expect((await at('/docs/glass-dock.md')).headers.get('x-robots-tag')).toContain('noindex')
  })
})

for (const mode of MODES)
  test(`an assistant connects and uses the tools, ${typeof mode === 'string' ? mode : mode.pin}`, async () => {
    const { client, transport, call } = await connect(mode)
    expect(client.getServerVersion()).toMatchObject({ name: 'neoteric-ui', version: VERSION })
    expect(client.getInstructions()).toContain('GlassScene')
    expect(transport.sessionId).toBeUndefined()
    const { tools } = await client.listTools()
    expect(tools.map((tool) => tool.name).sort()).toEqual(['neoteric_get_component', 'neoteric_get_guide', 'neoteric_search_components'])
    for (const tool of tools) expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false })
    // It is read in every conversation, also in those that are not about glass.
    expect(JSON.stringify(tools).length).toBeLessThan(4000)
    expect((await call('get_component', { name: 'glass-dock' })).text).toContain('# Glass Dock (`glass-dock`)')
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) => call('get_component', { name: NAMES[i] })))
    all.forEach(({ text }, i) => expect(text).toContain(`(\`${NAMES[i]}\`)`))
    await client.close()
  })

test('every component can be read, with all that is needed to use it', async () => {
  const { client, call } = await connect()
  expect(NAMES).toHaveLength(100)
  for (const name of NAMES) {
    const { text, failed } = await call('get_component', { name })
    expect(failed, name).toBe(false)
    expect(text, name).toMatch(/^# Glass /)
    expect(text, name).toContain(`npx shadcn@latest add HaikalAkif/neoteric-ui/${name}\n`)
    for (const part of ['## Example', '<GlassScene paint={paint}', '## Props']) expect(text, name).toContain(part)
    // Links lead somewhere from outside of the site too.
    expect(text, name).not.toContain('](/')
  }
  for (const name of ['GlassDock', 'Glass Dock', 'dock', 'glass_dock', '@neoteric/glass-dock', 'HaikalAkif/neoteric-ui/glass-dock', 'glass-dock.tsx']) expect((await call('get_component', { name })).text, name).toContain('# Glass Dock (`glass-dock`)')
  for (const topic of ['setup', 'scenes', 'material', 'rules']) expect((await call('get_guide', { topic })).text, topic).toMatch(/^# /)
  await client.close()
})

test('a wrong name or a wrong value says what would be right', async () => {
  const { client, call } = await connect()
  const wrong = async (tool: string, args: Record<string, unknown>) => {
    const { text, failed } = await call(tool, args)
    expect(failed, JSON.stringify(args).slice(0, 80)).toBe(true)
    return text
  }
  expect(await wrong('get_component', { name: 'glass-dok' })).toContain('Did you mean: glass-dock?')
  expect(await wrong('get_component', { name: 'GlassDatePicker' })).toMatch(/glass-calendar.*glass-dates/)
  expect(await wrong('get_component', { name: '???' })).toContain('Nothing has a similar name')
  for (const [tool, args] of [
    ['get_component', {}],
    ['get_component', { name: 'a'.repeat(5000) }],
    ['search_components', { query: 'a'.repeat(201) }],
    ['search_components', { query: 5 }],
    ['search_components', { query: 'dock', limit: 0 }],
    ['search_components', { query: 'dock', kind: 'widgets' }],
    ['get_guide', { topic: 'colours' }],
  ] as const)
    expect(await wrong(tool, args)).toMatch(/^Input validation error/)
  await client.close()
})

/** What people ask for, and what has to be among the first three. */
const SEARCHES: Record<string, string[]> = {
  'glass-dock': ['dock', 'glass dock', 'liquid glass dock', 'macos dock'],
  'glass-dialog': ['modal', 'modal dialog'],
  'glass-command': ['command palette', 'cmdk'],
  'glass-header': ['navbar', 'navigation bar'],
  'glass-sidebar': ['sidebar'],
  'glass-switch': ['toggle', 'dark mode toggle', 'settings page'],
  'glass-menu': ['dropdown'],
  'glass-select': ['select'],
  'glass-calendar': ['date picker', 'calendar'],
  'glass-dates': ['date range'],
  'glass-code': ['otp input', 'verification code'],
  'glass-drop': ['file upload'],
  'glass-toast': ['toast', 'notification'],
  'glass-line': ['chart'],
  'glass-bars': ['bar chart'],
  'glass-donut': ['pie chart'],
  'glass-table': ['table', 'data grid'],
  'glass-kanban': ['kanban'],
  'glass-pane': ['glassmorphism card', 'frosted glass panel', 'card'],
  'glass-button': ['button'],
  'glass-action': ['loading button'],
  'glass-input': ['text field', 'input'],
  'glass-textarea': ['textarea'],
  'glass-slider': ['slider'],
  'glass-range': ['range slider'],
  'glass-tabs': ['tabs'],
  'glass-tooltip': ['tooltip'],
  'glass-accordion': ['accordion', 'faq'],
  'glass-drawer': ['drawer', 'bottom sheet'],
  'glass-player': ['music player'],
  'glass-chat': ['chat', 'ai chat interface'],
  'glass-form': ['login form'],
  'glass-password': ['password'],
  'glass-avatars': ['avatar'],
  'glass-progress': ['progress bar', 'spinner'],
  'glass-skeleton': ['skeleton'],
  'glass-color': ['color picker'],
  'glass-carousel': ['carousel'],
  'glass-compare': ['image compare'],
  'glass-context': ['context menu', 'right click menu'],
  'glass-search': ['search bar'],
  'glass-combobox': ['autocomplete'],
  'glass-picks': ['multi select'],
  'glass-stepper': ['stepper'],
  'glass-steps': ['wizard'],
  'glass-breadcrumbs': ['breadcrumb'],
  'glass-pagination': ['pagination'],
  'glass-window': ['window'],
  'glass-popover': ['popover'],
  'glass-rating': ['rating stars'],
  'glass-checkbox': ['checkbox'],
  'glass-radio': ['radio'],
  'glass-tags': ['tag input'],
  'glass-badge': ['badge'],
  'glass-alert': ['alert'],
  'glass-signature': ['signature'],
  'glass-countdown': ['countdown'],
  'glass-heatmap': ['heatmap'],
  'glass-tree': ['tree view'],
  'glass-sortable': ['drag and drop list'],
  'glass-timeline': ['timeline'],
}

test('the search finds what people ask for', async () => {
  const { client, call } = await connect()
  const missed: string[] = []
  let first = 0
  for (const [want, queries] of Object.entries(SEARCHES))
    for (const query of queries) {
      const names = found((await call('search_components', { query })).text)
      if (names[0] === want) first++
      if (!names.slice(0, 3).includes(want)) missed.push(`${query}: ${names.join(', ')}`)
    }
  expect(missed).toEqual([])
  const asked = Object.values(SEARCHES).flat().length
  expect(first, `right at the top, of ${asked}`).toBeGreaterThanOrEqual(asked * 0.9)

  for (const query of ['', 'liquid glass', 'glassmorphism', 'a glass component for React']) expect(found((await call('search_components', { query })).text), query).toHaveLength(100)
  const forms = found((await call('search_components', { kind: 'forms' })).text)
  expect(forms).toEqual(pages.filter((page) => page.group === 'Forms').map((page) => page.item))
  expect(found((await call('search_components', { query: 'picker', limit: 2 })).text)).toHaveLength(2)
  const nothing = await call('search_components', { query: 'zzzz qqqq' })
  expect(nothing.failed).toBe(false)
  expect(nothing.text).toContain('Nothing in Neoteric UI matches')
  await client.close()
})
