import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import { ClientOnly, createFileRoute, Link, Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import Lenis from 'lenis'
import { lazy, Suspense, useEffect, useRef, type MouseEvent } from 'react'

import { pages, RELEASED, REPO } from '../../docs/content'
import { Nav } from '../../site/nav'
import '../../site/site.css'
import { READ_THEME, switchTheme } from '../../site/theme'

const OwnParts = lazy(() => import('../../site/own-parts'))

/** The docs and the changelog: header, list of pages, footer. */
export const Route = createFileRoute('/_site')({
  head: () => ({
    meta: [{ name: 'color-scheme', content: 'light dark' }],
    scripts: [{ children: READ_THEME }],
  }),
  component: Shell,
})

const ThemeButton = () => (
  <button type="button" className="theme" aria-label="Switch between light and dark" onClick={switchTheme}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <mask id="bite">
        <rect width="24" height="24" fill="#fff" />
        <circle className="bite" cx="17" cy="7" r="7" fill="#000" />
      </mask>
      <circle className="disc" cx="12" cy="12" r="8" fill="currentColor" mask="url(#bite)" />
      <path className="rays" d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </button>
)

const Foot = () => (
  <footer className="site-foot">
    <div>
      <a className="brand" href="/">
        Neoteric UI
      </a>
      <p>Glass for React that bends what is behind it.</p>
    </div>
    <nav aria-label="Footer">
      <div>
        <h2>Docs</h2>
        <ul>
          <li><Link to="/docs">Introduction</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'installation' }}>Installation</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'ai' }}>For AI agents</Link></li>
        </ul>
      </div>
      <div>
        <h2>Components</h2>
        <ul>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-dock' }}>Glass Dock</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-window' }}>Glass Window</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-dialog' }}>Glass Dialog</Link></li>
        </ul>
      </div>
      <div>
        <h2>Project</h2>
        <ul>
          <li><a href="/gallery">Gallery</a></li>
          <li><Link to="/changelog">Changelog</Link></li>
          <li><a href="/lab">Glass lab</a></li>
          {RELEASED && <li><a href={REPO}>GitHub</a></li>}
        </ul>
      </div>
    </nav>
    <p className="small">
      MIT licence, HaikalAkif. The material is ported from HyperGlass in <a href="https://github.com/gelenmedya/rustyfiles">rustyfiles</a>.
    </p>
  </footer>
)

function Shell() {
  const menu = useRef<HTMLDetailsElement>(null)
  const scroll = useRef<Lenis>(null)
  const { pathname } = useLocation()
  const go = useNavigate()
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
        <header className="site-top">
          {/* Plain links: the landing page and the lab bring their own styles. */}
          <a className="brand" href="/">
            Neoteric UI
          </a>
          <Link className="wide" to="/docs">Docs</Link>
          <a className="wide" href="/gallery">Gallery</a>
          <Link className="wide" to="/changelog">Changelog</Link>
          <a className="wide" href="/lab">Lab</a>
          {RELEASED && <a href={REPO}>GitHub</a>}
          <ThemeButton />
        </header>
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
