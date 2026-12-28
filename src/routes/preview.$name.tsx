import { ClientOnly, createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense, useSyncExternalStore } from 'react'

import { GlassScene } from '@/components/neoteric/glass-scene'

import { demos } from '../docs/demos'
import { BACKDROPS, backdropOf, isBackdrop } from '../site/backdrops'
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

const onHash = (changed: () => void) => {
  addEventListener('hashchange', changed)
  return () => removeEventListener('hashchange', changed)
}

function Preview() {
  const { name } = Route.useParams()
  const Demo = parts[name]
  // The page around the frame names another backdrop after the `#`.
  const asked = useSyncExternalStore(onHash, () => location.hash.slice(1), () => '')
  const theme = useTheme()
  return (
    <ClientOnly>
      <Suspense>
        <GlassScene paint={BACKDROPS[isBackdrop(asked) ? asked : backdropOf(name)][theme]} appearance={theme} className="preview">
          <Demo />
        </GlassScene>
      </Suspense>
    </ClientOnly>
  )
}
