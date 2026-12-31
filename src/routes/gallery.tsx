import '@fontsource-variable/jetbrains-mono'
import { ClientOnly, createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { lazy, startTransition, Suspense, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'

import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassScene } from '@/components/neoteric/glass-scene'

import { addCommand, KINDS, pages, RELEASED, type Kind, type Page } from '../docs/content'
import { demos } from '../docs/demos'
import { BACKDROPS, backdropOf, type Backdrop } from '../site/backdrops'
import { find } from '../site/find'
import { Foot, Top } from '../site/frame'
import '../site/site.css'
import '../site/gallery.css'
import { morph, sweep } from '../site/morph'
import { GroupIcon } from '../site/nav'
import { crumbs, seo } from '../site/seo'
import { READ_THEME, useTheme } from '../site/theme'

const LiveWall = lazy(() => import('../site/live-wall'))

const shown = pages.filter((page) => page.demo)
/** In place of a component whose file does not arrive, so that the others still show. */
const Lost = () => <GlassBadge>It did not load</GlassBadge>
const parts = Object.fromEntries(shown.map((page) => [page.demo, lazy(() => demos[page.demo!]().catch(() => ({ default: Lost })))]))
/** These need the room of two. */
const WIDE = new Set(['glass-kanban', 'glass-timeline', 'glass-carousel', 'glass-button', 'glass-pagination', 'glass-header', 'glass-coverflow', 'glass-heatmap'])

/** The room of those that are higher than the rest, kept before they start, so that nothing below them moves. */
const TALL: Record<string, number> = { accordion: 416, sidebar: 348, form: 576, calendar: 412, color: 362, 'tree-table': 363, kanban: 344, timeline: 404, activity: 440, line: 394, donut: 509, gauge: 373, wallet: 428, chat: 440, controls: 400, header: 384, options: 492, dates: 456, rings: 560, bars: 364, checklist: 362, coverflow: 364 }

/** Every component on a card: live above, its name and what it is for below. */
export const Route = createFileRoute('/gallery')({
  head: () => {
    const about = seo({ path: '/gallery', title: 'HyperGlass React components, live: Neoteric UI gallery', description: 'Every Neoteric UI component live on one page: docks, windows, dialogs, menus, forms and more, with install commands to copy.', data: [crumbs(['Neoteric UI', '/'], ['Gallery', '/gallery'])] })
    return { ...about, meta: [...about.meta, { name: 'color-scheme', content: 'light dark' }], scripts: [...about.scripts, { children: READ_THEME }] }
  },
  component: Gallery,
})

function CopyInstall({ item, title }: { item: string; title: string }) {
  const [said, setSaid] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`npx ${addCommand(item)}`)
      setSaid('Copied')
    } catch {
      setSaid('Not copied')
    }
    setTimeout(() => setSaid(''), 1600)
  }
  return (
    <button type="button" className="card-copy" data-done={said === 'Copied' ? '' : undefined} onClick={copy}>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {said === 'Copied' ? <path d="m4 10.500 4 4 8-9" /> : <path d="M7.500 7.500h9v9h-9zM12.500 4.500v-1h-9v9h1" />}
      </svg>
      <span aria-live="polite">{said || 'Install'}</span>
      <span className="unseen"> {title}: copy the command</span>
    </button>
  )
}

function Card({ page, backdrop }: { page: Page; backdrop: Backdrop | 'mix' }) {
  const { path, title, summary, item, badge } = page
  const demo = page.demo!
  const theme = useTheme()
  const go = useNavigate()
  const stage = useRef<HTMLDivElement>(null)
  // A hundred live components at once are a lot: each starts shortly before it comes into view, and rests when it is gone.
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = stage.current!
    const start = new IntersectionObserver((seen) => seen.at(-1)!.isIntersecting && startTransition(() => setNear(true)), { rootMargin: '700px 0px' })
    // What rests cannot hold the focus.
    const rest = new IntersectionObserver((seen) => el.toggleAttribute('data-away', !seen.at(-1)!.isIntersecting && !el.contains(document.activeElement)), { rootMargin: '300px 0px' })
    start.observe(el)
    rest.observe(el)
    return () => {
      start.disconnect()
      rest.disconnect()
    }
  }, [])
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    morph(stage.current, () => go({ to: path }))
  }
  const Demo = parts[demo]
  return (
    <article className="card" aria-label={title} data-demo={demo} data-wide={WIDE.has(demo) ? '' : undefined}>
      <div ref={stage} className="card-stage" style={{ minHeight: TALL[demo.slice('glass-'.length)] }}>
        {near && (
          <GlassScene paint={BACKDROPS[backdrop === 'mix' ? backdropOf(demo) : backdrop][theme]} appearance={theme} className="card-scene">
            <Suspense>
              <Demo />
            </Suspense>
          </GlassScene>
        )}
      </div>
      <div className="card-text">
        <h3>
          <Link to={path} onClick={open}>
            {title}
          </Link>
          {badge && <small className="card-badge" data-kind={badge}>{badge}</small>}
        </h3>
        <p>{summary}</p>
        {item && RELEASED && <CopyInstall item={item} title={title} />}
      </div>
    </article>
  )
}

/** Brings a section to the top. Cards that start on the way can move it or stop the scroll, so it looks again on arrival. */
function bring(section: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const own = new AbortController()
  // Whoever scrolls on their own is left alone.
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => own.abort(), { signal: own.signal, passive: true })
  let [last, calm, tries] = [NaN, 0, 0]
  const go = () => section.scrollIntoView({ behavior: still || tries ? 'auto' : 'smooth' })
  const look = () => {
    if (own.signal.aborted || !section.isConnected) return own.abort()
    calm = scrollY === last ? calm + 1 : 0
    last = scrollY
    if (calm > 12) {
      const off = section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop)
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      if (Math.abs(off) < 3 || (off > 0 && atEnd) || tries++ > 4) return own.abort()
      calm = 0
      go()
    }
    requestAnimationFrame(look)
  }
  go()
  requestAnimationFrame(look)
}

/** The kinds, with a slab under the one on the screen. */
function Kinds({ all, query, onPick }: { all: [string, Page[]][]; query: string; onPick: () => void }) {
  const list = useRef<HTMLElement>(null)
  const go = useNavigate()
  const [active, setActive] = useState('')
  const [slab, setSlab] = useState<CSSProperties>({ opacity: 0 })
  useEffect(() => {
    const look = () => {
      const from = all.filter(([kind]) => (document.getElementById(kind.toLowerCase())?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4)
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      setActive((atEnd ? all.at(-1) : from.at(-1))?.[0] ?? '')
    }
    look()
    addEventListener('scroll', look, { passive: true })
    return () => removeEventListener('scroll', look)
  }, [all, query])
  useEffect(() => {
    const place = () => {
      const link = list.current!.querySelector<HTMLElement>('[aria-current]')
      if (!link) return setSlab((was) => ({ ...was, opacity: 0 }))
      setSlab({ translate: `${link.offsetLeft}px 0`, width: link.offsetWidth, opacity: 1 })
      list.current!.scrollTo({ left: link.offsetLeft - (list.current!.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
    }
    place()
    const size = new ResizeObserver(place)
    size.observe(list.current!)
    return () => size.disconnect()
  }, [active])
  const pick = (e: MouseEvent, id: string) => {
    // All kinds are there again once the search is empty.
    flushSync(onPick)
    const section = document.getElementById(id)
    if (!section || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    bring(section)
    section.tabIndex = -1
    section.focus({ preventScroll: true })
    void go({ to: '.', hash: id, hashScrollIntoView: false, resetScroll: false })
  }
  return (
    <nav ref={list} aria-label="Kinds" className="wall-kinds">
      <span className="wall-slab" style={slab} aria-hidden="true" />
      {all.map(([kind, pages]) => (
        <a key={kind} href={`#${kind.toLowerCase()}`} aria-current={kind === active ? 'location' : undefined} onClick={(e) => pick(e, kind.toLowerCase())}>
          <GroupIcon of={kind as Kind} />
          {kind}
          <small>{pages.length}</small>
        </a>
      ))}
    </nav>
  )
}

const all = find('', shown)

function Gallery() {
  const theme = useTheme()
  const [query, setQuery] = useState('')
  const [backdrop, setBackdrop] = useState<Backdrop | 'mix'>('mix')
  const wall = useRef<HTMLElement>(null)
  const kinds = query.trim() ? find(query, shown) : all
  // What is found starts at the top, wherever the reader was.
  useEffect(() => {
    if (!query.trim()) return
    const from = document.querySelector('.gallery section, .wall-none')!.getBoundingClientRect().top - 40
    if (from < 0) scrollBy(0, from)
  }, [query])
  const count = kinds.reduce((sum, [, list]) => sum + list.length, 0)

  // The edges of the cards near the pointer light up.
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return
    let frame = 0
    let at: { x: number; y: number } | undefined
    const lit = new Set<HTMLElement>()
    const light = () => {
      frame = 0
      if (!at) return
      const { x, y } = at
      const cards = [...wall.current!.querySelectorAll<HTMLElement>('.card')].map((card) => [card, card.getBoundingClientRect()] as const)
      for (const [card, box] of cards) {
        // As far as the light reaches.
        const near = x > box.left - 260 && x < box.right + 260 && y > box.top - 260 && y < box.bottom + 260
        if (!near && !lit.delete(card)) continue
        if (near) lit.add(card)
        card.toggleAttribute('data-lit', near)
        if (!near) continue
        card.style.setProperty('--x', `${x - box.x}px`)
        card.style.setProperty('--y', `${y - box.y}px`)
      }
    }
    const onMove = (e: PointerEvent) => {
      at = { x: e.clientX, y: e.clientY }
      frame ||= requestAnimationFrame(light)
    }
    // While the page scrolls the light stays on its card: to follow would draw the edges anew in every frame.
    let rest = 0
    const onScroll = () => {
      clearTimeout(rest)
      rest = window.setTimeout(light, 100)
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(rest)
      removeEventListener('pointermove', onMove)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="gallery" id="top">
      <div className="site">
        <a className="skip" href="#wall">
          Skip to the components
        </a>
        <Top on="gallery" />
      </div>
      <main ref={wall} id="wall" tabIndex={-1}>
        <header className="wall-head">
          <h1>Gallery</h1>
          <p>Real components over one landscape. Press, drag and type in them.</p>
        </header>
        <div className="live">
          <ClientOnly>
            <Suspense>
              <LiveWall backdrop={backdrop} onBackdrop={(name) => sweep(theme, () => setBackdrop(name))} />
            </Suspense>
          </ClientOnly>
        </div>
        <header className="wall-head" id="all">
          <h2>All {shown.length}</h2>
          <p>Find one, copy its install, or open it to see its code.</p>
        </header>
        <div className="wall-bar">
          <form role="search" onSubmit={(e) => e.preventDefault()}>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12zM13.500 13.500 17 17" />
            </svg>
            <input type="search" value={query} placeholder="Find a component" aria-label="Find a component" autoComplete="off" spellCheck={false} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQuery('')} />
          </form>
          <Kinds all={all} query={query} onPick={() => setQuery('')} />
        </div>
        <p role="status" className="unseen">{query.trim() ? `${count} found` : ''}</p>
        {kinds.map(([kind, list]) => (
          <section key={kind} id={kind.toLowerCase()} aria-labelledby={`${kind}-title`}>
            <div className="wall-title">
              <h2 id={`${kind}-title`}>{kind}</h2>
              <p>{KINDS[kind as Kind]}</p>
            </div>
            <div className="wall-cards">
              {list.map((page) => (
                <Card key={page.path} page={page} backdrop={backdrop} />
              ))}
            </div>
          </section>
        ))}
        {!kinds.length && (
          <div className="wall-none">
            <h2>No component has that in it</h2>
            <p>Try one word, such as “date” or “list”.</p>
          </div>
        )}
      </main>
      <div className="site">
        <Foot />
      </div>
    </div>
  )
}
