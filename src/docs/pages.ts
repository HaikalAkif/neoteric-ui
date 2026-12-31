// Every page without its text: for lists, links and titles.
import list from 'virtual:docs-pages'

import type { Page as Whole } from './site'

export * from './site'

export type Page = Omit<Whole, 'sections'>
export const pages: Page[] = list

/** What it all is, in two sentences: for the landing page and for search engines. */
export const ABOUT = `${pages.filter((page) => page.item).length} HyperGlass components for React, free and open source. Real refraction in WebGL2, text that stays readable, and full keyboard support.`
