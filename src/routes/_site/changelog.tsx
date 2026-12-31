import { createFileRoute } from '@tanstack/react-router'

import { bodyOf } from '../../docs/body'
import { pages } from '../../docs/pages'
import { DocsPage } from '../../site/docs-page'
import { crumbs, seo } from '../../site/seo'

const page = pages.find((p) => p.path === '/changelog')!

export const Route = createFileRoute('/_site/changelog')({
  loader: () => bodyOf('/changelog'),
  head: () => seo({ path: page.path, title: 'Changelog: Neoteric UI', description: page.about, quiet: true, data: [crumbs(['Neoteric UI', '/'], ['Changelog', page.path])] }),
  component: () => <DocsPage path={page.path} body={Route.useLoaderData()} />,
})
