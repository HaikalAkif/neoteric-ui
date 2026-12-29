import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useState } from 'react'

import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassInput } from '@/components/neoteric/glass-input'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

import { addCommand, KINDS, pages, RELEASED, type Kind } from '../docs/content'
import { demos } from '../docs/demos'
import { BACKDROPS, type Backdrop } from '../site/backdrops'
import { BackdropPicker } from '../site/demo-bar'
import { find } from '../site/find'
import '../site/gallery.css'
import { crumbs, seo } from '../site/seo'
import { READ_THEME, useTheme } from '../site/theme'

const shown = pages.filter((page) => page.demo)
/** In place of a component whose file does not arrive, so that the others still show. */
const Lost = () => <GlassBadge>It did not load</GlassBadge>
const parts = Object.fromEntries(shown.map((page) => [page.demo, lazy(() => demos[page.demo!]().catch(() => ({ default: Lost })))]))

/** Every component on one backdrop that stands still, so the glass bends it as the page scrolls. */
export const Route = createFileRoute('/gallery')({
  head: () => {
    const about = seo({ path: '/gallery', title: 'Liquid glass React components, live: Neoteric UI gallery', description: 'Every Neoteric UI component live on one page: docks, windows, dialogs, menus, forms and more, with install commands to copy.', data: [crumbs(['Neoteric UI', '/'], ['Gallery', '/gallery'])] })
    return { ...about, meta: [...about.meta, { name: 'color-scheme', content: 'light dark' }], scripts: [...about.scripts, { children: READ_THEME }] }
  },
  component: Gallery,
})

function CopyInstall({ item }: { item: string }) {
  const [said, setSaid] = useState('Copy install')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`npx ${addCommand(item)}`)
      setSaid('Copied')
    } catch {
      setSaid('Not copied')
    }
    setTimeout(() => setSaid('Copy install'), 1600)
  }
  return (
    <button type="button" onClick={copy} aria-live="polite">
      {said}
    </button>
  )
}

function Gallery() {
  const theme = useTheme()
  const [query, setQuery] = useState('')
  const [backdrop, setBackdrop] = useState<Backdrop>('dunes')
  const kinds = find(query, shown)
  const all = find('', shown)
  return (
    <GlassScene paint={BACKDROPS[backdrop][theme]} appearance={theme} className="gallery">
      <GlassPane as="header" radius={24} className="gallery-top">
        <h1>Gallery</h1>
        <p>All {shown.length} components, live. Scroll, and watch the edges bend.</p>
        <nav aria-label="Site">
          <a href="/">Neoteric UI</a>
          <a href="/docs">Read the docs</a>
        </nav>
        <ClientOnly fallback={<div className="backdrops-room" />}>
          <BackdropPicker value={backdrop} onChange={setBackdrop} />
        </ClientOnly>
        <div className="gallery-find">
          <GlassInput label="Find a component" type="search" placeholder="Such as “menu” or “forms”" value={query} onChange={(e) => setQuery(e.target.value)} />
          <nav aria-label="Kinds" className="gallery-kinds">
            {all.map(([kind, list]) => (
              <a key={kind} href={`#${kind.toLowerCase()}`} onClick={() => setQuery('')}>
                {kind} <GlassBadge>{list.length}</GlassBadge>
              </a>
            ))}
          </nav>
        </div>
      </GlassPane>
      <main>
        {kinds.map(([kind, list]) => (
          <section key={kind} id={kind.toLowerCase()} aria-labelledby={`${kind}-title`}>
            <GlassPane radius={20} className="gallery-kind">
              <h2 id={`${kind}-title`}>{kind}</h2>
              <p>{KINDS[kind as Kind]}</p>
            </GlassPane>
            <div className="gallery-grid">
              {list.map(({ path, title, item, demo }) => {
                const Demo = parts[demo!]
                return (
                  <article key={path} aria-label={title} data-demo={demo}>
                    <div className="gallery-demo">
                      <ClientOnly>
                        <Suspense>
                          <Demo />
                        </Suspense>
                      </ClientOnly>
                    </div>
                    <GlassPane radius={16} className="gallery-name">
                      <h3>
                        <a href={path}>{title}</a>
                      </h3>
                      {item && RELEASED && <CopyInstall item={item} />}
                    </GlassPane>
                  </article>
                )
              })}
            </div>
          </section>
        ))}
        {!kinds.length && (
          <GlassPane radius={20} className="gallery-kind" role="status">
            <h2>No component has that in it</h2>
            <p>Try one word, such as “date” or “list”.</p>
          </GlassPane>
        )}
      </main>
    </GlassScene>
  )
}
