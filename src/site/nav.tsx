import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { find } from './find'

/** Every page by group, with a box to find one. `/` goes to the box. */
export function Nav() {
  const [query, setQuery] = useState('')
  const box = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const go = useNavigate()
  const { pathname } = useLocation()
  const groups = find(query)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, select')) return
      if (!box.current?.offsetParent) return
      e.preventDefault()
      box.current.focus()
    }
    addEventListener('keydown', onKeyDown)
    return () => removeEventListener('keydown', onKeyDown)
  }, [])
  useEffect(() => {
    setQuery('')
    // The sidebar is longer than the screen: bring the open page into it, without moving the page itself.
    const open = list.current?.querySelector<HTMLElement>('[aria-current]')
    const side = list.current?.closest('aside')
    if (!open || !side) return
    const [o, s] = [open.getBoundingClientRect(), side.getBoundingClientRect()]
    if (o.top < s.top + 80 || o.bottom > s.bottom - 24) side.scrollTop += o.top - s.top - s.height / 3
  }, [pathname])

  return (
    <nav aria-label="Docs">
      <form
        role="search"
        className="find"
        onSubmit={(e) => {
          e.preventDefault()
          const first = [...groups.flatMap(([, list]) => list)][0]
          if (query.trim() && first) void go({ to: first.path })
        }}
      >
        <input ref={box} type="search" value={query} placeholder="Find a page" aria-label="Find a page" autoComplete="off" spellCheck={false} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQuery('')} />
        <kbd aria-hidden="true">/</kbd>
      </form>
      <div ref={list} className="groups">
        {groups.map(([group, list]) => (
          <div key={group}>
            <h2>{group}</h2>
            <ul>
              {list.map((page) => (
                <li key={page.path}>
                  <Link to={page.path} activeOptions={{ exact: true }}>
                    {page.item ? page.title.replace('Glass ', '') : page.title}
                    {page.badge && (
                      <small className="pill" data-kind={page.badge}>
                        {page.badge}
                      </small>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!groups.length && <p role="status">No page has that in it.</p>}
      </div>
    </nav>
  )
}
