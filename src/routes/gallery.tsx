import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

import { addCommand, pages, RELEASED } from '../docs/content'
import { demos } from '../docs/demos'
import { dawn, dusk } from '../lab/wallpapers'
import '../site/gallery.css'
import { crumbs, seo } from '../site/seo'
import { READ_THEME, useTheme } from '../site/theme'

const shown = pages.flatMap((page) => (page.demo ? [{ ...page, Demo: lazy(demos[page.demo]) }] : []))

/** Every component on one backdrop that stands still, so the glass bends it as the page scrolls. */
export const Route = createFileRoute('/gallery')({
  head: () => {
    const about = seo({ path: '/gallery', title: 'Gallery: glass components for React, live', description: 'Every Neoteric UI component live on one page: docks, windows, dialogs, menus, forms and more, with install commands to copy.', data: [crumbs(['Neoteric UI', '/'], ['Gallery', '/gallery'])] })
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
  return (
    <GlassScene paint={theme === 'dark' ? dusk : dawn} appearance={theme} className="gallery">
      <GlassPane as="header" radius={24} className="gallery-top">
        <h1>Gallery</h1>
        <p>All {shown.length} components, live. Scroll, and watch the edges bend.</p>
        <nav aria-label="Site">
          <a href="/">Neoteric UI</a>
          <a href="/docs">Read the docs</a>
        </nav>
      </GlassPane>
      <main>
        {shown.map(({ path, title, item, demo, Demo }) => (
          <section key={path} aria-label={title} data-demo={demo}>
            <div className="gallery-demo">
              <ClientOnly>
                <Suspense>
                  <Demo />
                </Suspense>
              </ClientOnly>
            </div>
            <GlassPane radius={16} className="gallery-name">
              <h2>
                <a href={path}>{title}</a>
              </h2>
              {item && RELEASED && <CopyInstall item={item} />}
            </GlassPane>
          </section>
        ))}
      </main>
    </GlassScene>
  )
}
