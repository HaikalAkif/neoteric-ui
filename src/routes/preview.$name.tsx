import { ClientOnly, createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { GlassScene } from '@/components/neoteric/glass-scene'

import { demos } from '../docs/demos'
import { dawn, dusk } from '../lab/wallpapers'
import '../site/preview.css'
import { READ_THEME, useTheme } from '../site/theme'

const parts = Object.fromEntries(Object.entries(demos).map(([name, load]) => [name, lazy(load)]))

/** One demo alone on a backdrop. The docs show it in a frame, so it behaves as it would on its own page. */
export const Route = createFileRoute('/preview/$name')({
  loader: ({ params }) => {
    if (!demos[params.name]) throw notFound()
  },
  head: ({ params }) => ({ meta: [{ title: `${params.name}: Neoteric UI` }, { name: 'robots', content: 'noindex' }, { name: 'color-scheme', content: 'light dark' }], scripts: [{ children: READ_THEME }] }),
  component: Preview,
})

function Preview() {
  const Demo = parts[Route.useParams().name]
  const theme = useTheme()
  return (
    <ClientOnly>
      <Suspense>
        <GlassScene paint={theme === 'dark' ? dusk : dawn} appearance={theme} className="preview">
          <Demo />
        </GlassScene>
      </Suspense>
    </ClientOnly>
  )
}
