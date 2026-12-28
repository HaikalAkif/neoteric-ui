import { createFileRoute } from '@tanstack/react-router'

import { DocsPage } from '../../site/docs-page'

export const Route = createFileRoute('/docs/')({
  head: () => ({ meta: [{ title: 'Introduction: Neoteric UI' }] }),
  component: () => <DocsPage path="/docs" />,
})
