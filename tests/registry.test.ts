import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'

import { pages, slug } from '../src/docs/content'
import { expect, test } from './test'

// What the shadcn CLI installs has to be complete, or a component does not even compile in someone's project.

type Item = { name: string; registryDependencies?: string[]; files: { path: string }[] }
const items: Item[] = JSON.parse(readFileSync('registry.json', 'utf8')).items
const FOLDER = 'src/components/neoteric'
const byName = new Map(items.map((item) => [item.name, item]))

function filesOf(name: string, seen = new Set<string>()): Set<string> {
  const item = byName.get(name.split('/').pop()!)
  expect(item, `${name} is in the registry`).toBeTruthy()
  if (seen.has(item!.name)) return new Set()
  seen.add(item!.name)
  return new Set([...item!.files.map((f) => f.path), ...(item!.registryDependencies ?? []).flatMap((d) => [...filesOf(d, seen)])])
}

test('every file in the registry is there', () => {
  expect(items.flatMap((i) => i.files.map((f) => f.path)).filter((path) => !existsSync(path))).toEqual([])
})

test('every component brings all that it imports', () => {
  const lacking: string[] = []
  for (const { name } of items) {
    const files = filesOf(name)
    for (const path of files) {
      if (!/\.tsx?$/.test(path)) continue
      for (const [, from] of readFileSync(path, 'utf8').matchAll(/(?:from|import) '(\.[^']+)'/g)) {
        const file = normalize(join(dirname(path), from))
        if (![file, `${file}.ts`, `${file}.tsx`].some((f) => files.has(f))) lacking.push(`${name}: ${path} imports ${from}`)
      }
    }
  }
  expect([...new Set(lacking)]).toEqual([])
})

test('every component is in the registry, the docs and the demos', () => {
  const shipped = new Set(items.flatMap((i) => i.files.map((f) => f.path)))
  expect(readdirSync(FOLDER).filter((f) => /\.tsx?$/.test(f) && !shipped.has(`${FOLDER}/${f}`))).toEqual([])
  const documented = new Set(pages.map((p) => p.item))
  expect(items.map((i) => i.name).filter((name) => !documented.has(name))).toEqual([])
  expect(pages.filter((p) => p.item && !existsSync(`src/docs/demos/${p.demo}.tsx`)).map((p) => p.path)).toEqual([])
})

test('every link in the docs leads to a page and a heading that are there', () => {
  const places = new Set(['/', '/gallery', '/showcase', '/lab', '/llms.txt', '/llms-full.txt'])
  for (const { path, item, demo, sections } of pages) {
    places.add(path).add(`${path}.md`)
    for (const title of [...(demo ? ['Preview'] : []), ...(item ? ['Install'] : []), ...sections.map((s) => s.title)]) places.add(`${path}#${slug(title)}`)
  }
  const links = pages.flatMap((page) => [...JSON.stringify(page.sections).matchAll(/\]\((\/[^)]*)\)/g)].map((m) => [page.path, m[1]]))
  expect(links.length).toBeGreaterThan(100)
  expect(links.filter(([, to]) => !places.has(to))).toEqual([])
})
