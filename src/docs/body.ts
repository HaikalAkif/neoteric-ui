// The text of a page and the code it shows, each page in a file of its own.
import load from 'virtual:docs-bodies'

import type { Page } from './site'

export type Body = {
  sections: Page['sections']
  /** The file of the demo at the top, which is the code that the page shows. */
  source: string
  /** The files of the pages from shows/ that run in the text. */
  shows: Record<string, string>
}

/** For the loader of a page. The first page brings its text along in the HTML; for the next ones it is fetched. */
export async function bodyOf(path: string): Promise<Body> {
  try {
    return (await load[path]()).default
  } catch (error) {
    if (typeof document === 'undefined') throw error
    // The file is gone, for example after a release: the address itself knows the new one.
    location.assign(path)
    return new Promise(() => {})
  }
}
