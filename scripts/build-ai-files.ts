// Makes public/llms.txt, sitemap.xml, robots.txt, a Markdown copy of each docs page, and the lists in the README and the skill, from src/docs/content.ts.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { addCommand, GROUPS, pages, RELEASED, REPO, SITE, type Block, type Page } from '../src/docs/content.ts'

const fence = (code: string) => '```tsx\n' + code.trim() + '\n```'
const cell = (text: string) => text.replaceAll('|', '\\|')

function block(b: Block): string {
  if (typeof b === 'string') return b
  if ('list' in b) return b.list.map((line) => `- ${line}`).join('\n')
  if ('code' in b) return fence(b.code)
  if ('run' in b) return '```sh\nnpx ' + b.run + '\n```'
  if ('changes' in b) return b.changes.map(([kind, text]) => `- **${kind}:** ${text}`).join('\n')
  if ('keys' in b) return b.keys.map(([keys, does]) => `- **${keys}**: ${does}`).join('\n')
  return ['| Name | Type or default | What it does |', '|---|---|---|', ...b.props.map(([name, type, what]) => `| \`${name}\` | \`${cell(type)}\` | ${cell(what)} |`)].join('\n')
}

function markdown(page: Page) {
  const parts = [`# ${page.heading ?? page.title}`, page.summary]
  if (page.item && RELEASED) parts.push('## Install', '```sh\nnpx ' + addCommand(page.item) + '\n```')
  if (page.demo) parts.push('## Example', 'Place it inside a `GlassScene` (see /docs/scenes).', fence(readFileSync(`src/docs/demos/${page.demo}.tsx`, 'utf8')))
  for (const { title, body } of page.sections) parts.push(`## ${title}`, ...body.map(block))
  return parts.join('\n\n') + '\n'
}

rmSync('public/docs', { recursive: true, force: true })
const file = (page: Page) => `${page.path === '/docs' ? '/docs/get-started' : page.path}.md`
for (const page of pages) {
  mkdirSync(dirname(`public${file(page)}`), { recursive: true })
  writeFileSync(`public${file(page)}`, markdown(page))
}
const group = (name: Page['group']) => [`## ${name}`, pages.filter((p) => p.group === name).map((p) => `- [${p.title}](${SITE}${file(p)}): ${p.summary}`).join('\n')]
writeFileSync('public/llms.txt', ['# Neoteric UI', `> HyperGlass components for React: glass surfaces that bend a backdrop they are given. ${RELEASED ? `Source: ${REPO}` : 'In development, not released yet.'}`, ...GROUPS.flatMap(group)].join('\n\n') + '\n')
writeFileSync('public/llms-full.txt', pages.map(markdown).join('\n---\n\n'))

/** The lists of components in files that people write otherwise. */
function list(path: string, table: (name: Page['group'], all: Page[]) => string) {
  const [from, to] = ['<!-- components: written by pnpm build -->', '<!-- /components -->']
  const text = readFileSync(path, 'utf8')
  if (!text.includes(from) || !text.includes(to)) throw new Error(`${path} has lost the place for its list of components`)
  const tables = GROUPS.map((name) => [name, pages.filter((p) => p.group === name && p.item)] as const).filter(([, all]) => all.length)
  writeFileSync(path, text.slice(0, text.indexOf(from) + from.length) + '\n' + tables.map(([name, all]) => table(name, all)).join('\n\n') + '\n' + text.slice(text.indexOf(to)))
}
const rows = (all: Page[], first: (page: Page) => string) => all.map((p) => `| ${first(p)} | ${cell(p.summary)} |`).join('\n')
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
