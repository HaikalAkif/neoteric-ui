import { createFileRoute } from '@tanstack/react-router'

import { bodyOf } from '../../../docs/body'
import { pages } from '../../../docs/pages'
import { DocsPage } from '../../../site/docs-page'
import { crumbs, seo } from '../../../site/seo'

export const Route = createFileRoute('/_site/docs/')({
  loader: () => bodyOf('/docs'),
  head: () => seo({ path: '/docs', title: 'Get started with Neoteric UI: HyperGlass components for React', description: pages[0].about, data: [crumbs(['Neoteric UI', '/'], ['Get started', '/docs'])] }),
  component: () => <DocsPage path="/docs" body={Route.useLoaderData()} />,
})
