import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import { pages, type Group } from '../docs/content'
import { find } from './find'

/** One small drawing for each group. */
export const ICONS: Record<Group, string> = {
  Start: 'M4 17V3.500M4 4h11l-2.500 3.500L15 11H4',
  Surfaces: 'm10 3 7.500 3.750L10 10.500 2.500 6.750zM3 10.500l7 3.500 7-3.500M3 14l7 3.500 7-3.500',
  Navigation: 'M10 17.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM12.750 7.250l-1.750 3.750-3.750 1.750L9 9z',
  Forms: 'M2.500 6h15v8h-15zM5.500 8.500v3',
  Data: 'M3 17h14M5 14v-4M10 14V4M15 14V7.500',
  Feedback: 'M5 13.500V9a5 5 0 0 1 10 0v4.500l1.500 1.500h-13zM8.500 17.500h3',
  Showpieces: 'M10 2.500 11.900 8.100 17.500 10l-5.600 1.900L10 17.500l-1.900-5.600L2.500 10l5.600-1.900z',
  More: 'M10 5.500V10l3 2M10 17.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15z',
}
export const GroupIcon = ({ of }: { of: Group }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[of]} />
  </svg>
)

type Spot = { x: number; y: number; w: number; h: number }
const spotOf = (link: Element | null | undefined, list: HTMLElement): Spot | undefined => {
  const l = link?.getBoundingClientRect()
  if (!l?.width || !l.height) return
  const box = list.getBoundingClientRect()
  return { x: l.x - box.x, y: l.y - box.y, w: l.width, h: l.height }
}
const at = (spot?: Spot, shown = true) => (spot ? ({ translate: `${spot.x}px ${spot.y}px`, width: spot.w, height: spot.h, opacity: shown ? 1 : 0 } as CSSProperties) : { opacity: 0 })

/** Every page by group, with a box to find one. `/` goes to the box. */
export function Nav() {
  const [query, setQuery] = useState('')
  const box = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const go = useNavigate()
  const { pathname } = useLocation()
  const here = pathname.replace(/\/$/, '')
  const group = pages.find((p) => p.path === here)?.group ?? 'Start'
  const [open, setOpen] = useState<Set<Group>>(() => new Set<Group>(['Start', group]))
  const groups = find(query)
  const id = useId()
  // Two slabs lie under the list. One rests on the open page, the other goes where the pointer is.
  const [on, setOn] = useState<Spot>()
  // It appears under the pointer and fades where it was left. Only from one link to the next does it glide.
  const [over, setOver] = useState<{ spot?: Spot; shown: boolean; glides: boolean }>({ shown: false, glides: false })
  const leave = () => setOver((was) => (was.shown ? { spot: was.spot, shown: false, glides: false } : was))
  const [glides, setGlides] = useState(false)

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
  useLayoutEffect(() => {
    const el = list.current!
    const place = () => setOn(spotOf(el.querySelector('[aria-current="page"]'), el))
    setGlides(true)
    place()
    // While groups open and close the slab stays on its page, without gliding after it.
    const size = new ResizeObserver(() => {
      setGlides(false)
      leave()
      place()
    })
    size.observe(el)
    return () => size.disconnect()
  }, [pathname, query])
  useEffect(() => {
    setQuery('')
    setOpen((was) => (was.has(group) ? was : new Set(was).add(group)))
    // The sidebar can be longer than the screen: bring the open page into it, without moving the page itself.
    const link = list.current?.querySelector<HTMLElement>('[aria-current="page"]')
    const side = list.current?.closest('aside')
    if (!link || !side) return
    const [l, s] = [link.getBoundingClientRect(), side.getBoundingClientRect()]
    if (l.top < s.top + 80 || l.bottom > s.bottom - 24) side.scrollTop += l.top - s.top - s.height / 3
  }, [pathname, group])

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const link = (e.target as Element).closest('.group-list a')
    if (link) setOver((was) => ({ spot: spotOf(link, list.current!), shown: true, glides: was.shown }))
    else leave()
  }
  const toggle = (name: Group) =>
    setOpen((was) => {
      const next = new Set(was)
      if (!next.delete(name)) next.add(name)
      return next
    })

  return (
    <nav aria-label="Docs" className="nav">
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
      <div ref={list} className="groups" onPointerOver={onPointerOver} onPointerLeave={leave}>
        <span className="slab" data-follows={over.glides ? '' : undefined} style={at(over.spot, over.shown)} aria-hidden="true" />
        <span className="slab" data-on="" data-glides={glides ? '' : undefined} style={at(on)} aria-hidden="true">
          <i key={pathname} />
        </span>
        {groups.map(([name, list]) => {
          const shown = !!query.trim() || open.has(name as Group)
          return (
            <div key={name} className="group" data-open={shown ? '' : undefined}>
              <h2>
                <button type="button" aria-expanded={shown} aria-controls={`${id}${name}`} onClick={() => toggle(name as Group)}>
                  <GroupIcon of={name as Group} />
                  {name}
                  <small>{list.length}</small>
                  <svg className="chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 4 4 4-4 4" />
                  </svg>
                </button>
              </h2>
              <div className="group-list" id={`${id}${name}`} inert={!shown}>
                <ul>
                  {list.map((page) => (
                    <li key={page.path}>
                      <Link to={page.path} activeOptions={{ exact: true }}>
                        <span>{page.item ? page.title.replace('Glass ', '') : page.title}</span>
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
            </div>
          )
        })}
        {!groups.length && <p role="status">No page has that in it.</p>}
      </div>
    </nav>
  )
}
