import { ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { slug } from '../docs/content'
import type { Place } from './thread'

const Thread = lazy(() => import('./thread'))

/** Where on the page each section counts as the one being read, going up only and never past the end. */
function stopsOf(titles: string[]) {
  const end = document.documentElement.scrollHeight - innerHeight
  const line = Math.min(160, innerHeight / 3)
  // The last sections can be too short to reach the top of the screen. They share what is left of the way.
  const least = Math.min(60, Math.max(0, end) / titles.length)
  let limit = end - 4
  const stops = titles.map((title) => (document.getElementById(slug(title))?.getBoundingClientRect().top ?? 0) + scrollY - line)
  for (let i = stops.length - 1; i >= 0; i--) {
    stops[i] = Math.min(stops[i], limit)
    limit = stops[i] - least
  }
  return stops
}

/** The sections of a page on a thread. A glass bead glides along it with the reader. */
export function Rail({ titles }: { titles: string[] }) {
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const place = useRef<Place>({ at: 0 }).current
  /** A pressed section stays marked on the way there, and until someone scrolls. */
  const held = useRef(false)
  const go = (at: number) => {
    place.at = at
    place.moved?.()
    setActive(Math.round(at))
  }

  useEffect(() => {
    const look = () => {
      if (held.current || !titles.length) return
      const stops = stopsOf(titles)
      if (document.documentElement.scrollHeight - innerHeight < 8) return go(0)
      const i = Math.max(0, stops.filter((stop) => stop <= scrollY).length - 1)
      const gap = stops[i + 1] - stops[i]
      // The bead waits at a section, and sets off shortly before the next one.
      const way = Math.min(140, gap * 0.6)
      const t = i + 1 < stops.length && gap > 0 ? Math.max(0, (scrollY - stops[i + 1] + way) / way) : 0
      go(i + t * t * (3 - 2 * t))
    }
    look()
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    const free = () => {
      held.current = false
    }
    const byKey = (e: KeyboardEvent) => ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) && free()
    // On the page itself a press is on the scrollbar.
    const byBar = (e: PointerEvent) => e.target === document.documentElement && free()
    addEventListener('wheel', free, { passive: true })
    addEventListener('touchmove', free, { passive: true })
    addEventListener('keydown', byKey)
    addEventListener('popstate', free)
    addEventListener('pointerdown', byBar)
    return () => {
      removeEventListener('wheel', free)
      removeEventListener('touchmove', free)
      removeEventListener('keydown', byKey)
      removeEventListener('popstate', free)
      removeEventListener('pointerdown', byBar)
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
    }
  }, [titles])

  return (
    <nav className="on-page" aria-label="On this page">
      <h2>On this page</h2>
      <div className="threaded">
        <ClientOnly>
          <Suspense>
            <Thread list={list} place={place} />
          </Suspense>
        </ClientOnly>
        <ul ref={list}>
        {titles.map((title, i) => (
          <li key={title}>
            <a
              href={`#${slug(title)}`}
              aria-current={i === active ? 'location' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                held.current = true
                go(i)
              }}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
      </div>
      <a
        className="to-top"
        href="#top"
        onClick={() => {
          held.current = true
          go(0)
        }}
      >
        Back to top
      </a>
    </nav>
  )
}
