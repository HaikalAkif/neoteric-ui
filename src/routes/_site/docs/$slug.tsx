import { createFileRoute, notFound } from '@tanstack/react-router'

import { pages } from '../../../docs/content'
import { KNOWN } from '../../../docs/known'
import { DocsPage } from '../../../site/docs-page'
import { crumbs, seo } from '../../../site/seo'

const find = (slug: string) => pages.find((page) => page.path === `/docs/${slug}`)

export const Route = createFileRoute('/_site/docs/$slug')({
  loader: ({ params }) => {
    if (!find(params.slug)) throw notFound()
  },
  head: ({ params }) => {
    const page = find(params.slug)
    if (!page) return {}
    const title = page.item ? `${KNOWN[page.item.slice('glass-'.length)]} for React: ${page.title} | Neoteric UI` : `${page.title}: Neoteric UI`
    return seo({ path: page.path, title, description: page.about, data: [crumbs(['Neoteric UI', '/'], ['Docs', '/docs'], [page.title, page.path])] })
  },
  component: () => <DocsPage path={`/docs/${Route.useParams().slug}`} />,
})
