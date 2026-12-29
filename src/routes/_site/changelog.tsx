import { createFileRoute } from '@tanstack/react-router'

import { pages } from '../../docs/content'
import { DocsPage } from '../../site/docs-page'
import { crumbs, seo } from '../../site/seo'

const page = pages.find((p) => p.path === '/changelog')!

export const Route = createFileRoute('/_site/changelog')({
  head: () => seo({ path: page.path, title: 'Changelog: Neoteric UI', description: page.about, quiet: true, data: [crumbs(['Neoteric UI', '/'], ['Changelog', page.path])] }),
  component: () => <DocsPage path={page.path} />,
})
