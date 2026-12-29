import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import '../lab/lab.css'
import { seo } from '../site/seo'

const Lab = lazy(() => import('../lab/lab'))

export const Route = createFileRoute('/lab')({
  head: () => {
    const page = seo({ path: '/lab', quiet: true, title: 'Glass lab: Neoteric UI', description: 'Tune frost, tint, refraction and saturation of WebGL2 glass over your own picture, see the text contrast, and copy the settings.' })
    return { ...page, meta: [...page.meta, { name: 'color-scheme', content: 'dark' }] }
  },
  component: () => (
    <ClientOnly>
      <Suspense>
        <Lab />
      </Suspense>
    </ClientOnly>
  ),
})
