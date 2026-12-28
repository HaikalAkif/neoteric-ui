import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import '../lab/lab.css'

const Lab = lazy(() => import('../lab/lab'))

export const Route = createFileRoute('/lab')({
  head: () => ({ meta: [{ title: 'Glass lab: Neoteric UI' }, { name: 'color-scheme', content: 'dark' }] }),
  component: () => (
    <ClientOnly>
      <Suspense>
        <Lab />
      </Suspense>
    </ClientOnly>
  ),
})
