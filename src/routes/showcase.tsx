import font from '@fontsource-variable/geologica/files/geologica-latin-full-normal.woff2?url'
import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import '../site/site.css'
import '../site/words.css'
import { FIRST, TALL } from '../showcase/first'
import { crumbs, seo } from '../site/seo'
import { READ_THEME } from '../site/theme'

const Showcase = lazy(() => import('../showcase/showcase'))

const DESCRIPTION = 'A whole demo website made with Neoteric UI: a museum with 26 real paintings, a page for each, tickets, a planned visit and a staff desk. Built with 100 components.'

/** For search engines, and until the page is ready, which needs a browser. */
const Words = () => (
  <main className="showcase-words">
    <h1>A full website made with Neoteric UI</h1>
    <p>{DESCRIPTION}</p>
    <p>
      <a href="/docs">Get started with Neoteric UI</a> or see <a href="/gallery">every component in the gallery</a>.
    </p>
  </main>
)

export const Route = createFileRoute('/showcase')({
  head: () => {
    const page = seo({ path: '/showcase', title: 'Showcase: a full website made with Neoteric UI', description: DESCRIPTION, data: [crumbs(['Neoteric UI', '/'], ['Showcase', '/showcase'])] })
    const painting = { rel: 'preload', as: 'image', type: 'image/webp', fetchPriority: 'high' } as const
    const letters = { rel: 'preload', as: 'font', type: 'font/woff2', href: font, crossOrigin: 'anonymous' } as const
    const links = [...page.links, letters, { ...painting, href: FIRST.tall, media: TALL }, { ...painting, href: FIRST.whole, media: `not all and ${TALL}` }]
    return { ...page, links, meta: [...page.meta, { name: 'color-scheme', content: 'light dark' }], scripts: [...page.scripts, { children: READ_THEME }] }
  },
  component: () => (
    <ClientOnly fallback={<Words />}>
      <Suspense fallback={<Words />}>
        <Showcase />
      </Suspense>
    </ClientOnly>
  ),
})
