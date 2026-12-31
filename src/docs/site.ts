// What the docs are made of, and what every page of the site has to know. Small: it is part of the first script.

export type Block =
  | string
  | { list: string[] }
  | { code: string; file?: string }
  /** A page from shows/ that runs, above its own code. */
  | { show: string; file: string }
  /** The same thing for several tools, of which one is shown at a time. */
  | { tabs: { name: string; file: string; code: string; note: string }[]; label: string }
  /** A command that downloads a tool and runs it, shown for each package manager. */
  | { run: string }
  | { changes: [kind: 'New' | 'Improved' | 'Fixed', text: string][] }
  | { props: [name: string, type: string, what: string][] }
  | { keys: [keys: string, does: string][] }

/** The order of the lists in the docs. The five in the middle hold the components. */
export const KINDS = {
  Surfaces: 'What everything else sits on, or opens in.',
  Navigation: 'Getting from one place to another.',
  Forms: 'What people press, type and choose.',
  Data: 'What there is, to look through and put in order.',
  Feedback: 'What the app says back.',
  Showpieces: 'Whole pieces of a desktop, ready to use.',
}
export type Kind = keyof typeof KINDS
export type Group = 'Start' | Kind | 'More'
export const GROUPS = ['Start', ...Object.keys(KINDS), 'More'] as Group[]

export type Page = {
  path: string
  title: string
  summary: string
  /** The description in search results: up to about 155 characters. */
  about: string
  group: Group
  badge?: 'New' | 'Updated'
  /** A file in demos/ to show at the top. */
  demo?: string
  /** What the shadcn CLI installs. */
  item?: string
  /** The large title, when it says more than the name in the lists. */
  heading?: string
  /** Kept out of search engines, so that it does not stand in for the pages people look for. */
  quiet?: true
  sections: { title: string; body: Block[] }[]
}

export const SITE = 'https://neoteric-ui.haikalakif.com'
/** Off hides the install commands and the links to the repository, for when it is private. */
export const RELEASED: boolean = true
export const REPO = 'https://github.com/HaikalAkif/neoteric-ui'
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const addCommand = (item: string) => `shadcn@latest add HaikalAkif/neoteric-ui/${item}`
export const RUNNERS = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' }
