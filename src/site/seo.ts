import { SITE } from '../docs/content'

const NAME = 'Neoteric UI'

type About = { path: string; title: string; description: string; /** Kept out of search engines. */ quiet?: boolean; /** For search engines, as schema.org data. */ data?: Record<string, unknown>[] }

/** What search engines and link previews are told about a page. */
export function seo({ path, title, description, quiet, data = [] }: About) {
  const url = SITE + (path === '/' ? '/' : path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      ...(quiet ? [{ name: 'robots', content: 'noindex, follow' }] : []),
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: NAME },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: `${SITE}/og.jpg` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'The word Neoteric on folds of silk, bent by a glass disc' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: data.map((item) => ({ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', ...item }) })),
  }
}

export const crumbs = (...steps: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})
