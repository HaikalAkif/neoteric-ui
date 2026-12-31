// Makes public/llms.txt, sitemap.xml, robots.txt, a Markdown copy of each docs page, the lists in the README and the skill,
// and what the MCP server knows (src/mcp/data.json), from src/docs/content.ts.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { addCommand, GROUPS, MCP, pages, RELEASED, REPO, RULES, SCENE_AROUND, SITE, type Block, type Page } from '../src/docs/content.ts'
import { ALSO, KNOWN, MEANT } from '../src/docs/known.ts'

const KINDS_OF_CODE: Record<string, string> = { json: 'json', txt: 'text', Terminal: 'sh' }
const fence = (code: string, file = '') => '```' + (KINDS_OF_CODE[file.split('.').pop()!] ?? 'tsx') + '\n' + code.trim() + '\n```'
/** Links in the docs begin with a slash. Away from the site they need the whole address. */
const whole = (text: string) => text.replaceAll('](/', `](${SITE}/`)
const cell = (text: string) => text.replaceAll('|', '\\|')

function block(b: Block): string {
  if (typeof b === 'string') return whole(b)
  if ('list' in b) return b.list.map((line) => `- ${whole(line)}`).join('\n')
  if ('code' in b) return fence(b.code, b.file)
  if ('show' in b) return fence(readFileSync(`src/docs/shows/${b.show}.tsx`, 'utf8'))
  if ('tabs' in b) return b.tabs.map(({ name, file, code, note }) => `**${name}**${file === 'Terminal' ? '' : ` (\`${file}\`)`}: ${whole(note)}\n\n${fence(code, file)}`).join('\n\n')
  if ('run' in b) return '```sh\nnpx ' + b.run + '\n```'
  if ('changes' in b) return b.changes.map(([kind, text]) => `- **${kind}:** ${whole(text)}`).join('\n')
  if ('keys' in b) return b.keys.map(([keys, does]) => `- **${keys}**: ${does}`).join('\n')
  return ['| Name | Type or default | What it does |', '|---|---|---|', ...b.props.map(([name, type, what]) => `| \`${name}\` | \`${cell(type)}\` | ${cell(whole(what))} |`)].join('\n')
}

const sections = (page: Page) => page.sections.flatMap(({ title, body }) => [`## ${title}`, ...body.map(block)])

function markdown(page: Page) {
  const parts = [`# ${page.heading ?? page.title}`, page.summary]
  if (page.item && RELEASED) parts.push('## Install', '```sh\nnpx ' + addCommand(page.item) + '\n```')
  if (page.demo) parts.push('## Example', whole('Place it inside a [scene](/docs/scenes).'), fence(readFileSync(`src/docs/demos/${page.demo}.tsx`, 'utf8')))
  parts.push(...sections(page))
  return parts.join('\n\n') + '\n'
}

rmSync('public/docs', { recursive: true, force: true })
const file = (page: Page) => `${page.path === '/docs' ? '/docs/get-started' : page.path}.md`
for (const page of pages) {
  mkdirSync(dirname(`public${file(page)}`), { recursive: true })
  writeFileSync(`public${file(page)}`, markdown(page))
}
const group = (name: Page['group']) => [`## ${name}`, pages.filter((p) => p.group === name).map((p) => `- [${p.title}](${SITE}${file(p)}): ${p.summary}`).join('\n')]
writeFileSync('public/llms.txt', ['# Neoteric UI', `> HyperGlass components for React: glass surfaces that bend a backdrop they are given. ${RELEASED ? `Source: ${REPO}` : 'In development, not released yet.'}`, `An MCP server with the same docs is at ${MCP}.`, ...GROUPS.flatMap(group)].join('\n\n') + '\n')
writeFileSync('public/llms-full.txt', pages.map(markdown).join('\n---\n\n'))

/** Writes a part of a file that people write otherwise. */
function between(path: string, name: string, part: string) {
  const [from, to] = [`<!-- ${name}: written by pnpm build -->`, `<!-- /${name} -->`]
  const text = readFileSync(path, 'utf8')
  if (!text.includes(from) || !text.includes(to)) throw new Error(`${path} has lost the place for its ${name}`)
  writeFileSync(path, `${text.slice(0, text.indexOf(from) + from.length)}\n${part}\n${text.slice(text.indexOf(to))}`)
}
function list(path: string, table: (name: Page['group'], all: Page[]) => string) {
  const tables = GROUPS.map((name) => [name, pages.filter((p) => p.group === name && p.item)] as const).filter(([, all]) => all.length)
  between(path, 'components', tables.map(([name, all]) => table(name, all)).join('\n\n'))
}
const rows = (all: Page[], first: (page: Page) => string) => all.map((p) => `| ${first(p)} | ${cell(p.summary)} |`).join('\n')
between('skills/neoteric-ui/SKILL.md', 'rules', RULES.map((rule) => `- ${rule}`).join('\n'))
between('README.md', 'scene', fence(readFileSync('src/docs/shows/first-pane.tsx', 'utf8')))
list('README.md', (name, all) => `<details>\n<summary><b>${name}</b> (${all.length})</summary>\n\n| Component | What it is |\n|---|---|\n${rows(all, (p) => `[${p.title}](${SITE}${p.path})`)}\n\n</details>`)
list('skills/neoteric-ui/SKILL.md', (name, all) => `**${name}**\n\n| Item | What it is |\n|---|---|\n${rows(all, (p) => `\`${p.item}\``)}`)

/** The day its files last changed, from git. Nothing is better than a wrong date, so without git there is none. */
function changed(...files: string[]) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { encoding: 'utf8' }).trim()
  } catch {
    return ''
  }
}
const url = (path: string, day: string) => `  <url><loc>${SITE}${path}</loc>${day && `<lastmod>${day}</lastmod>`}</url>`
const urls = [
  url('/', changed('src/home', 'src/routes/index.tsx')),
  ...pages.filter((p) => !p.quiet).map((p) => url(p.path, p.item ? changed(`src/components/neoteric/${p.item}.tsx`, `src/docs/demos/${p.demo}.tsx`) : changed('src/docs/content.ts'))),
  url('/gallery', changed('src/docs/demos')),
  url('/showcase', changed('src/showcase')),
]
writeFileSync('public/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>'].join('\n') + '\n')
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

// What the MCP server knows.
type Item = { name: string; registryDependencies?: string[] }
const items = new Map((JSON.parse(readFileSync('registry.json', 'utf8')).items as Item[]).map((item) => [item.name, item]))
/** What comes along when `name` is installed, all the way down. */
function brings(name: string, seen = new Set<string>()) {
  for (const address of items.get(name)?.registryDependencies ?? []) {
    const other = address.split('/').pop()!
    if (seen.has(other)) continue
    seen.add(other)
    brings(other, seen)
  }
  return seen
}
const components = pages.flatMap((page) => {
  const { item: name, demo, title, group, summary, about } = page
  if (!name) return []
  if (!items.has(name)) throw new Error(`${name} is not in registry.json`)
  const example = readFileSync(`src/docs/demos/${demo}.tsx`, 'utf8')
  const part = /export default function (\w+)/.exec(example)?.[1]
  if (!part) throw new Error(`The demo ${demo} has no default export with a name`)
  const short = name.slice('glass-'.length)
  const along = [...brings(name)].filter((other) => other !== name)
  const uses = page.sections.find((s) => s.title === 'Use it for')?.body.map(block).join(' ') ?? ''
  const doc = [
    `# ${title} (\`${name}\`)`,
    summary,
    `Kind: ${group}. Docs: ${SITE}${page.path}`,
    '## Install',
    'In a project with shadcn (it has a `components.json`):',
    '```sh\nnpx ' + addCommand(name) + '\n```',
    along.length ? `This also installs ${along.map((other) => `\`${other}\``).join(', ')}.` : 'This is the base: it brings the glass engine, `GlassScene` and `GlassStage`.',
    'Without shadcn, copy all components once: `npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric`',
    'Never write these files from memory. Do not edit `components/neoteric/engine`.',
    '## Example',
    fence(example),
    '## It must be inside a scene',
    `Glass only bends the backdrop of a \`GlassScene\` around it. One scene for the whole page is enough. With \`${part}\` from the example above as \`Example\`:`,
    fence(SCENE_AROUND),
    ...sections(page),
  ].join('\n\n')
  return [{ name, title, kind: group as string, known: KNOWN[short] ?? '', summary, words: `${about} ${uses} ${ALSO[short] ?? ''}`, doc }]
})
const guide = (path: string) => {
  const page = pages.find((p) => p.path === path)
  if (!page) throw new Error(`The MCP server has a guide from ${path}, which is not there`)
  return [`# ${page.heading ?? page.title}`, page.summary, `Docs: ${SITE}${path}`, ...sections(page)].join('\n\n')
}
const lost = Object.values(MEANT).flat().filter((name) => !items.has(name))
if (lost.length) throw new Error(`MEANT in known.ts names what is not there: ${lost.join(', ')}`)
const facts = {
  version: JSON.parse(readFileSync('package.json', 'utf8')).version as string,
  site: SITE,
  kinds: [...new Set(components.map((c) => c.kind.toLowerCase()))],
  guides: { setup: guide('/docs'), scenes: guide('/docs/scenes'), material: guide('/docs/material'), rules: `# Rules for Neoteric UI\n\n${RULES.map((rule) => `- ${rule}`).join('\n')}` },
  meant: MEANT,
}
// One component to a line, so that a change is easy to see.
writeFileSync('src/mcp/data.json', `${JSON.stringify(facts, null, 1).slice(0, -2)},\n "components": [\n${components.map((c) => JSON.stringify(c)).join(',\n')}\n ]\n}\n`)
