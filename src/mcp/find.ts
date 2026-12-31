// How the MCP server finds a component by what it does, and by a name that is not quite right.
import data from './data.json'

export type Component = (typeof data.components)[number]

/** Words that every component answers to, so they say nothing about which one is meant. */
const COMMON = new Set('glass glassy liquid glassmorphism glassmorphic frosted frost hyperglass neoteric ui component components react a an the for with of to and or in on my app that some'.split(' '))
const wordsOf = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

const MEANT: Record<string, string[]> = data.meant
const PHRASES = Object.keys(MEANT)
const fields = data.components.map((c) => ({ c, name: wordsOf(c.name).slice(1), known: wordsOf(c.known), summary: wordsOf(c.summary), words: wordsOf(c.words) }))

function hit(list: string[], word: string) {
  if (list.includes(word)) return 1
  if (word.length >= 3 && list.some((w) => w.startsWith(word) || (w.length >= 3 && word.startsWith(w)))) return 0.5
  return 0
}

/** The best fits first. Without a word that says anything, all of them in the order of the docs. */
export function search(query: string, kind: string | undefined, limit: number): { all: boolean; found: Component[]; more: number } {
  const asked = wordsOf(query).filter((word) => !COMMON.has(word))
  const pool = fields.filter(({ c }) => !kind || c.kind.toLowerCase() === kind)
  if (!asked.length) return { all: true, found: pool.map(({ c }) => c), more: 0 }
  const said = ` ${wordsOf(query).join(' ')} `
  const meant = new Map<string, number>()
  for (const phrase of PHRASES) if (said.includes(` ${phrase} `)) for (const name of MEANT[phrase]) meant.set(name, (meant.get(name) ?? 0) + 7)
  const scored = pool
    .map(({ c, name, known, summary, words }, order) => {
      let score = meant.get(c.name) ?? 0
      for (const word of asked) score += Math.max(8 * hit(name, word), 6 * hit(known, word), 3 * hit(summary, word), 2 * hit(words, word))
      return { c, score, order }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
  return { all: false, found: scored.slice(0, limit).map(({ c }) => c), more: Math.max(0, scored.length - limit) }
}

/** `GlassDock`, `Glass Dock`, `dock`, `@neoteric/glass-dock` and `owner/repo/glass-dock` all mean `glass-dock`. */
export function nameOf(given: string) {
  const last = given.trim().split('/').pop()!.replace(/\.(tsx?|json)$/i, '')
  const kebab = last.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return kebab.startsWith('glass-') || !kebab ? kebab : `glass-${kebab}`
}

/** How many letters have to be added, taken away or changed to make `b` out of `a`. */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let last = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1))
      last = keep
    }
  }
  return row[b.length]
}

/** Up to five for “did you mean”: first those spelled almost alike, then those that do what the name says. */
export function near(name: string) {
  const bare = name.replace(/^glass-/, '')
  const close = data.components
    .map((c) => ({ name: c.name, off: distance(bare, c.name.replace(/^glass-/, '')) }))
    .filter((c) => c.off <= Math.max(1, Math.floor(bare.length / 3)) || (bare.length >= 3 && c.name.includes(bare)))
    .sort((a, b) => a.off - b.off)
    .map((c) => c.name)
  const { all, found } = search(bare, undefined, 5)
  return [...new Set([...close, ...(all ? [] : found.map((c) => c.name))])].slice(0, 5)
}
