import { createFileRoute } from '@tanstack/react-router'

import { pages } from '../../docs/content'
import { DocsPage } from '../../site/docs-page'
import { crumbs, seo } from '../../site/seo'

const page = pages.find((p) => p.path === '/privacy')!

export const Route = createFileRoute('/_site/privacy')({
  head: () => seo({ path: page.path, title: 'Privacy policy: Neoteric UI', description: page.about, quiet: true, data: [crumbs(['Neoteric UI', '/'], ['Privacy policy', page.path])] }),
  component: () => <DocsPage path={page.path} />,
})
