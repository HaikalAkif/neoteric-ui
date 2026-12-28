import { createFileRoute, Link, Outlet, useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { pages, RELEASED, REPO } from '../../docs/content'
import '../../site/site.css'

export const Route = createFileRoute('/docs')({
  head: () => ({ meta: [{ name: 'color-scheme', content: 'light dark' }] }),
  component: Shell,
})

const Nav = () => (
  <nav aria-label="Docs">
    {(['Start', 'Components'] as const).map((group) => (
      <div key={group}>
        <h2>{group}</h2>
        <ul>
          {pages
            .filter((page) => page.group === group)
            .map((page) => (
              <li key={page.path}>
                <Link to={page.path} activeOptions={{ exact: true }}>
                  {page.title}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    ))}
  </nav>
)

function Shell() {
  const menu = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    if (menu.current) menu.current.open = false
  }, [pathname])
  const page = pages.find((p) => p.path === pathname.replace(/\/$/, ''))
  return (
    <div className="site">
      <a className="skip" href="#content">
        Skip to the content
      </a>
      <header className="site-top">
        {/* Plain links: the landing page and the lab bring their own styles. */}
        <a className="brand" href="/">
          Neoteric UI
        </a>
        <a href="/lab">Lab</a>
        {RELEASED && <a href={REPO}>GitHub</a>}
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
  )
}
