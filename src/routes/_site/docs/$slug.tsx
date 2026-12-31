import { createFileRoute, notFound } from '@tanstack/react-router'

import { bodyOf } from '../../../docs/body'
import { pages } from '../../../docs/pages'
import { KNOWN } from '../../../docs/known'
import { DocsPage } from '../../../site/docs-page'
import { loadPart } from '../../../site/part'
import { crumbs, seo } from '../../../site/seo'

const find = (slug: string) => pages.find((page) => page.path === `/docs/${slug}`)

export const Route = createFileRoute('/_site/docs/$slug')({
  loader: async ({ params }) => {
    const page = find(params.slug)
    if (!page) throw notFound()
    // Runs as soon as a link is pointed at, so the component is there when the preview asks for it.
    if (page.demo && typeof document !== 'undefined') loadPart(page.demo).catch(() => {})
    return bodyOf(page.path)
  },
  head: ({ params }) => {
    const page = find(params.slug)
    if (!page) return {}
    const known = page.item && KNOWN[page.item.slice('glass-'.length)]
    const whole = `${known} for React: ${page.title} | Neoteric UI`
    // Search results cut off what is longer.
    const title = !known ? `${page.title} | Neoteric UI` : whole.length > 62 ? `${known}: ${page.title} | Neoteric UI` : whole
    return seo({ path: page.path, title, description: page.about, data: [crumbs(['Neoteric UI', '/'], ['Docs', '/docs'], [page.title, page.path])] })
  },
  component: () => <DocsPage path={`/docs/${Route.useParams().slug}`} body={Route.useLoaderData()} />,
})
