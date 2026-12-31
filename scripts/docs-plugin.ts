// Cuts src/docs/content.ts into the list of pages, which every page of the site needs, and one file for the text of each.
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import type { Plugin } from 'vite'

import type { Page } from '../src/docs/site.ts'

const CONTENT = resolve('src/docs/content.ts')
const [PAGES, BODIES, BODY] = ['virtual:docs-pages', 'virtual:docs-bodies', 'virtual:docs-body']

/** Read again when it has changed, for the dev server. */
const read = async (): Promise<Page[]> => (await import(`${pathToFileURL(CONTENT)}?t=${statSync(CONTENT).mtimeMs}`)).pages

export function docs(): Plugin {
  return {
    name: 'docs',
    enforce: 'pre',
    resolveId: (id) => (id === PAGES || id === BODIES || id.startsWith(`${BODY}/`) ? `\0${id}` : undefined),
    async load(id) {
      if (id.split('?')[0] === CONTENT) this.error('This holds the text of all pages. Import ./pages or ./body in the site.')
      if (!id.startsWith('\0virtual:docs-')) return
      this.addWatchFile(CONTENT)
      const pages = await read()
      const name = id.slice(1)
      if (name === PAGES) return `export default ${JSON.stringify(pages.map((page) => ({ ...page, sections: undefined })))}`
      if (name === BODIES) return `export default {${pages.map(({ path }) => `${JSON.stringify(path)}: () => import(${JSON.stringify(BODY + path)})`)}}`
      const page = pages.find(({ path }) => BODY + path === name)!
      const shows = page.sections.flatMap(({ body }) => body.flatMap((block) => (typeof block === 'object' && 'show' in block ? [block.show] : [])))
      const file = (path: string) => JSON.stringify(`${resolve('src/docs', path)}.tsx?raw`)
      return [
        ...(page.demo ? [`import source from ${file(`demos/${page.demo}`)}`] : ["const source = ''"]),
        ...shows.map((show, i) => `import show${i} from ${file(`shows/${show}`)}`),
        `export default { source, shows: {${shows.map((show, i) => `${JSON.stringify(show)}: show${i}`)}}, sections: ${JSON.stringify(page.sections)} }`,
      ].join('\n')
    },
  }
}
