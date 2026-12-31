import { createFileRoute } from '@tanstack/react-router'

import { pages } from '../../../docs/content'
import { DocsPage } from '../../../site/docs-page'
import { crumbs, seo } from '../../../site/seo'

export const Route = createFileRoute('/_site/docs/')({
  head: () => seo({ path: '/docs', title: 'Get started with Neoteric UI: HyperGlass components for React', description: pages[0].about, data: [crumbs(['Neoteric UI', '/'], ['Get started', '/docs'])] }),
  component: () => <DocsPage path="/docs" />,
})
