import { ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { slug } from '../docs/content'
import type { Place } from './thread'

const Thread = lazy(() => import('./thread'))

const HEADER = 80

const topsOf = (titles: string[]) => titles.map((title) => document.getElementById(slug(title))?.getBoundingClientRect().top ?? 0)
const endOf = () => document.getElementById('content')?.getBoundingClientRect().bottom ?? innerHeight

/**
 * The height on the screen at which someone reads. It is just below the header at the start of the text, a third of the
 * way down in the middle of it, and at the bottom of the screen at its end, so that short last sections get their turn.
 */
function lineOf() {
  const all = endOf() + scrollY - innerHeight
  if (all <= 0) return HEADER
  const third = innerHeight * 0.3
  const start = third * Math.min(1, all / (innerHeight * 1.1))
  const last = (start / third) * innerHeight * 0.8
  const left = all - scrollY
  if (left < last) return third + (innerHeight - third) * Math.min(1, 1 - left / last)
  return HEADER + (third - HEADER) * Math.min(1, scrollY / start)
}

/** The section on that line. */
function readOf(titles: string[]) {
  const line = lineOf()
  return Math.max(0, topsOf(titles).filter((top) => top <= line).length - 1)
}

/** What is on the screen, counted in sections: from 1.5 to 3 is the second half of the second one and all of the third. */
function seenOf(titles: string[]): [number, number] {
  const tops = topsOf(titles)
  const bottom = endOf()
  const count = (y: number) => {
    if (y <= tops[0]) return 0
    const i = tops.filter((top) => top <= y).length - 1
    return i + Math.min(1, (y - tops[i]) / Math.max(1, (tops[i + 1] ?? bottom) - tops[i]))
  }
  return [count(HEADER), count(innerHeight)]
}

/** The sections of a page on a thread. A glass bead glides along it with the reader. */
export function Rail({ titles }: { titles: string[] }) {
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const place = useRef<Place>({ at: 0, seen: [0, 0] }).current
  const [seen, setSeen] = useState('')
  /** A pressed section stays marked on the way there, and until someone has scrolled a little from `from`. */
  const held = useRef<{ from?: number } | null>(null)
  const go = (at: number) => {
    place.at = at
    place.moved?.()
    setActive(at)
  }

  useEffect(() => {
    const look = () => {
      if (!titles.length) return
      place.seen = seenOf(titles)
      const from = held.current?.from
      if (from !== undefined && Math.abs(scrollY - from) > 120) held.current = null
      if (!held.current) go(readOf(titles))
      else place.moved?.()
      // A sliver at the edge of the screen does not count.
      setSeen(titles.filter((_, i) => i === place.at || Math.min(place.seen[1], i + 1) - Math.max(place.seen[0], i) > 0.08).join('|'))
    }
    held.current = null
    look()
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    // Code that opens, or a preview that arrives, moves the sections without a scroll.
    const size = new ResizeObserver(look)
    const content = document.getElementById('content')
    if (content) size.observe(content)
    const free = () => {
      if (held.current) held.current.from ??= scrollY
    }
    const leave = () => {
      held.current = null
    }
    const byKey = (e: KeyboardEvent) => ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) && free()
    // On the page itself a press is on the scrollbar.
    const byBar = (e: PointerEvent) => e.target === document.documentElement && free()
    addEventListener('wheel', free, { passive: true })
    addEventListener('touchmove', free, { passive: true })
    addEventListener('keydown', byKey)
    addEventListener('popstate', leave)
    addEventListener('pointerdown', byBar)
    return () => {
      size.disconnect()
      removeEventListener('wheel', free)
      removeEventListener('touchmove', free)
      removeEventListener('keydown', byKey)
      removeEventListener('popstate', leave)
      removeEventListener('pointerdown', byBar)
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
    }
  }, [titles])

  // On a short screen the rail scrolls by itself, and the marked row stays in sight.
  useEffect(() => {
    const row = list.current?.children[active] as HTMLElement | undefined
    const rail = root.current
    if (!row || !rail || rail.scrollHeight <= rail.clientHeight) return
    const [a, b] = [row.getBoundingClientRect(), rail.getBoundingClientRect()]
    const by = a.top < b.top + 60 ? a.top - b.top - 60 : Math.max(0, a.bottom - b.bottom + 60)
    if (by) rail.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [active])

  return (
    <nav ref={root} className="on-page" aria-label="On this page">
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
              data-seen={seen.split('|').includes(title) ? '' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                held.current = {}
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
          held.current = {}
          go(0)
        }}
      >
        Back to top
      </a>
    </nav>
  )
}
