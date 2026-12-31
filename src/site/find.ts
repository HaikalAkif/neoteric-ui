import { GROUPS, pages, type Group, type Page } from '../docs/content'
import { ALSO } from '../docs/known'

/** Pages by group that have every word of `query` in their title, kind, summary or other names. Those with it in the title come first. */
export function find(query: string, all: Page[] = pages): [Group, Page[]][] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const has = (text: string) => words.every((word) => text.toLowerCase().includes(word))
  const fits = all.filter((page) => has(`${page.title} ${page.group} ${page.summary} ${ALSO[page.item?.slice('glass-'.length) ?? ''] ?? ''}`))
  return GROUPS.map((group): [Group, Page[]] => [group, fits.filter((page) => page.group === group).sort((a, b) => Number(has(b.title)) - Number(has(a.title)))]).filter(([, list]) => list.length > 0)
}
