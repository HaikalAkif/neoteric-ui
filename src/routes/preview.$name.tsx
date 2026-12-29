import { ClientOnly, createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect, useReducer, useState, useSyncExternalStore } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassScene } from '@/components/neoteric/glass-scene'

import { demos } from '../docs/demos'
import { BACKDROPS, backdropOf, isBackdrop } from '../site/backdrops'
import { useGlass } from '../site/glass'
import { loadPart, parts } from '../site/part'
import '../site/preview.css'
import { READ_THEME, useTheme } from '../site/theme'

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

/** Lets the docs around the frame change the component in it. */
function useShow() {
  const go = useNavigate()
  useEffect(() => {
    let last = ''
    let late = 0
    window.showPreview = (name) => {
      last = name
      clearTimeout(late)
      // The old component does not stand under the new title for long.
      late = window.setTimeout(() => (document.documentElement.dataset.waiting = ''), 200)
      const done = () => {
        clearTimeout(late)
        delete document.documentElement.dataset.waiting
      }
      loadPart(name).then(
        async () => {
          if (last !== name) return
          await go({ to: '/preview/$name', params: { name }, hash: '', replace: true })
          if (last === name) done()
        },
        // The file is gone, for example after a release: the page itself knows the new one.
        () => last === name && location.replace(`/preview/${name}`),
      )
    }
    return () => {
      clearTimeout(late)
      delete window.showPreview
    }
  }, [go])
}

function Preview() {
  const { name } = Route.useParams()
  const [, arrived] = useReducer((n: number) => n + 1, 0)
  const [lost, setLost] = useState('')
  const Demo = parts[name]
  // The page around the frame names another backdrop after the `#`.
  const asked = useSyncExternalStore(onHash, () => location.hash.slice(1), () => '')
  const theme = useTheme()
  const glass = useGlass()
  useShow()
  useEffect(() => {
    if (!parts[name]) loadPart(name).then(arrived, () => setLost(name))
  }, [name])
  return (
    <ClientOnly>
      <GlassScene paint={BACKDROPS[isBackdrop(asked) ? asked : backdropOf(name)][theme]} appearance={theme} look={glass} corners={glass.corners / 100} className="preview">
        {Demo && <Demo key={name} />}
        {!Demo && lost === name && <GlassButton onClick={() => location.reload()}>It did not load. Try again</GlassButton>}
      </GlassScene>
    </ClientOnly>
  )
}
