import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import { ClientOnly, createFileRoute, Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import Lenis from 'lenis'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react'

import { pages, RELEASED } from '../../docs/content'
import { Foot, Top } from '../../site/frame'
import { Nav } from '../../site/nav'
import '../../site/site.css'
import { READ_THEME } from '../../site/theme'

const OwnParts = lazy(() => import('../../site/own-parts'))

/** The docs and the changelog: header, list of pages, footer. */
export const Route = createFileRoute('/_site')({
  head: () => ({
    meta: [{ name: 'color-scheme', content: 'light dark' }],
    scripts: [{ children: READ_THEME }],
  }),
  component: Shell,
})

function Shell() {
  const menu = useRef<HTMLDetailsElement>(null)
  const scroll = useRef<Lenis>(null)
  const { pathname } = useLocation()
  const go = useNavigate()
  // The first page is there at once. Those after it come up from below.
  const first = useRef(pathname)
  useLayoutEffect(() => {
    if (first.current !== pathname) document.documentElement.dataset.went = ''
  }, [pathname])
  useEffect(() => {
    if (menu.current) menu.current.open = false
    // A glide that is still running would carry the new page down with it.
    scroll.current?.stop()
    scroll.current?.start()
  }, [pathname])
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, allowNestedScroll: true })
    scroll.current = lenis
    return () => {
      scroll.current = null
      lenis.destroy()
    }
  }, [])
  /** Glides to a section. Left to itself the browser jumps there first, and the glide would start with a flash. */
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || !scroll.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const id = link.hash.slice(1)
    const target = document.getElementById(id)
    if (!target && id !== 'top') return
    e.preventDefault()
    // It may not have heard yet of the last move of the page, and would set off from the wrong place.
    scroll.current.scrollTo(scrollY, { immediate: true, force: true })
    scroll.current.scrollTo(target ?? 0)
    void go({ to: '.', hash: target ? id : '', hashScrollIntoView: false, resetScroll: false })
    // The keyboard goes on from there too.
    if (target) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }
  const page = pages.find((p) => p.path === pathname.replace(/\/$/, ''))
  return (
    <div className="site" onClick={onClick}>
      <a className="skip" href="#content">
        Skip to the content
      </a>
      <div className="frame">
        <Top />
        <details ref={menu} className="menu">
          <summary>{page?.title ?? 'Docs'}</summary>
          <Nav />
        </details>
        <aside>
          <Nav />
        </aside>
        <Outlet />
      </div>
      {RELEASED && (
        <section className="own" aria-label="Made with Neoteric UI">
          <ClientOnly>
            <Suspense>
              <OwnParts item={page?.item ?? 'glass-dock'} name={page?.item ? page.title : 'Glass Dock'} />
            </Suspense>
          </ClientOnly>
        </section>
      )}
      <Foot />
    </div>
  )
}
