import { createFileRoute, notFound } from '@tanstack/react-router'

import { pages } from '../../docs/content'
import { DocsPage } from '../../site/docs-page'

const find = (slug: string) => pages.find((page) => page.path === `/docs/${slug}`)

export const Route = createFileRoute('/docs/$slug')({
  loader: ({ params }) => {
    if (!find(params.slug)) throw notFound()
  },
  head: ({ params }) => {
    const page = find(params.slug)
    return page ? { meta: [{ title: `${page.title}: Neoteric UI` }, { name: 'description', content: page.summary }] } : {}
  },
  component: () => <DocsPage path={`/docs/${Route.useParams().slug}`} />,
})
