import { useLocation } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCheckbox } from '@/components/neoteric/glass-checkbox'
import { GlassChips } from '@/components/neoteric/glass-chips'
import { GlassContext } from '@/components/neoteric/glass-context'
import { GlassCoverflow } from '@/components/neoteric/glass-coverflow'
import { GlassDrawer } from '@/components/neoteric/glass-drawer'
import { GlassHistogram } from '@/components/neoteric/glass-histogram'
import { GlassMenu } from '@/components/neoteric/glass-menu'
import { GlassPagination } from '@/components/neoteric/glass-pagination'
import { GlassPicks } from '@/components/neoteric/glass-picks'
import { GlassRuler } from '@/components/neoteric/glass-ruler'
import { GlassSearch } from '@/components/neoteric/glass-search'
import { GlassSegmented } from '@/components/neoteric/glass-segmented'
import { GlassSelect } from '@/components/neoteric/glass-select'
import { GlassSkeleton } from '@/components/neoteric/glass-skeleton'
import { GlassTable } from '@/components/neoteric/glass-table'
import { toast } from '@/components/neoteric/glass-toast'
import { useWidth } from '@/components/neoteric/use-chart'

import { clock, pictureOf, ROOMS, roomOf, sizeOf, sourceOf, WORKS, type Work } from './art'
import { icon } from './icons'
import { Painting } from './light'
import { Part, useSite } from './site'

const PER_PAGE = 9
const YEARS: [number, number] = [1830, 1930]
const PAINTERS = [...new Set(WORKS.map((w) => w.artist))].sort((a, b) => a.split(' ').at(-1)!.localeCompare(b.split(' ').at(-1)!)).map((name) => ({ value: name, label: name }))
const lastName = (w: Work) => w.artist.split(' ').at(-1)!

/** The room in the address. */
const roomsIn = (hash: string) => ROOMS.map((r) => r.id).filter((id) => hash === `works/${id}`)

export default function Works() {
  const { route, keep, go, asked } = useSite()
  const [words, setWords] = useState('')
  // The browser hears of the new address a little later than the router.
  const hash = useLocation({ select: (l) => l.hash })
  const visit = `${hash} ${asked}`
  const [rooms, setRooms] = useState(() => roomsIn(hash))
  const [painters, setPainters] = useState<string[]>([])
  const [years, setYears] = useState(YEARS)
  const [kept, setKept] = useState(false)
  const [sort, setSort] = useState('hour')
  const [as, setAs] = useState('wall')
  const [page, setPage] = useState(1)
  const [at, setAt] = useState(11)
  const [drawer, setDrawer] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900

  const found = useMemo(() => {
    const asked = words.trim().toLowerCase()
    return WORKS.filter(
      (w) =>
        `${w.title} ${w.artist} ${w.year} ${w.text}`.toLowerCase().includes(asked) &&
        (!rooms.length || rooms.includes(roomOf(w).id)) &&
        (!painters.length || painters.includes(w.artist)) &&
        w.made >= years[0] &&
        w.made <= years[1] &&
        (!kept || route.includes(w.id)),
    ).sort((a, b) => (sort === 'year' ? a.made - b.made : sort === 'size' ? b.cm[0] * b.cm[1] - a.cm[0] * a.cm[1] : sort === 'painter' ? lastName(a).localeCompare(lastName(b)) : a.hour - b.hour))
  }, [words, rooms, painters, years, kept, route, sort])
  // Another question begins at its first answer. Taking a painting off the route does not.
  const question = JSON.stringify([words, rooms, painters, years, kept, sort])
  const before = useRef(question)
  useEffect(() => {
    if (before.current === question) return
    before.current = question
    setPage(1)
    setAt(0)
  }, [question])

  const more = painters.length + (years[0] > YEARS[0] || years[1] < YEARS[1] ? 1 : 0) + (kept ? 1 : 0)
  const clear = () => {
    setWords('')
    setRooms([])
    setPainters([])
    setYears(YEARS)
    setKept(false)
  }
  // A link to a room may be pressed while this page is open, also twice.
  const came = useRef(visit)
  useEffect(() => {
    if (came.current === visit || !hash.startsWith('works')) return
    came.current = visit
    clear()
    setRooms(roomsIn(hash))
    scrollTo({ top: 0, behavior: 'instant' })
  }, [visit])
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE))
  const shown = Math.min(page, pages)
  const actions = (w: Work) => [
    { id: 'open', label: 'Go closer', icon: icon('near'), onSelect: () => go('work', w.id) },
    { id: 'keep', label: route.includes(w.id) ? 'Take it off your route' : 'Put it on your route', icon: icon('route'), onSelect: () => keep(w.id) },
    { id: 'source', label: 'See it in Cleveland', icon: icon('link'), line: true, onSelect: () => void window.open(sourceOf(w), '_blank', 'noopener') },
  ]
  return (
    <div ref={root} className="md-works" data-as={as}>
      <h1 className="glass-unseen">Paintings</h1>
      <div className="md-tools">
        <Part is="glass-search">
          <GlassSearch label="Search the paintings" placeholder="Monet, river, 1882" value={words} onChange={setWords} width={240} />
        </Part>
        {!narrow && (
          <Part is="glass-chips">
            <GlassChips label="Rooms" options={ROOMS.map((r) => ({ value: r.id, label: r.title }))} value={rooms} onChange={setRooms} />
          </Part>
        )}
        <span className="md-gap" />
        <Part is="glass-segmented">
          <GlassSegmented
            label="Show as"
            value={as}
            onChange={setAs}
            options={[
              { value: 'wall', label: 'Wall' },
              { value: 'flip', label: 'Flip' },
              { value: 'grid', label: 'Grid' },
              { value: 'list', label: 'List' },
            ]}
          />
        </Part>
        <GlassButton onClick={() => setDrawer(true)}>{more ? `Filters, ${more} on` : 'Filters'}</GlassButton>
        {!narrow && (
          <Part is="glass-menu">
            <GlassMenu
              label={icon('more')}
              aria-label="More"
              align="end"
              items={[
                {
                  id: 'copy',
                  label: 'Copy a list of these',
                  icon: icon('link'),
                  onSelect: () =>
                    void navigator.clipboard.writeText(found.map((w) => `${w.artist}, ${w.title}, ${w.year}. ${sourceOf(w)}`).join('\n')).then(
                      () => toast(`${found.length} paintings are copied`),
                      () => toast('The browser did not allow it'),
                    ),
                },
                { id: 'clear', label: 'Clear all filters', icon: icon('undo'), onSelect: clear },
              ]}
            />
          </Part>
        )}
      </div>

      {!found.length ? (
        <div className="md-none">
          <h2>An empty wall</h2>
          <p>No painting is all of that at once.</p>
          <GlassButton onClick={clear}>Clear the filters</GlassButton>
        </div>
      ) : as === 'wall' ? (
        <Wall key={found.map((w) => w.id).join()} works={found} actions={actions} byHour={sort === 'hour'} />
      ) : as === 'flip' ? (
        <div className="md-flip">
          <Part is="glass-coverflow">
            <GlassCoverflow
              label="Paintings"
              size={380}
              value={Math.min(at, found.length - 1)}
              onChange={setAt}
              onOpen={(i) => go('work', found[i].id)}
              covers={found.map((w) => ({ id: w.id, title: w.title, detail: `${w.artist}, ${w.year}`, picture: <img src={pictureOf(w.id, true)} alt="" draggable={false} /> }))}
            />
          </Part>
          <p>{found[Math.min(at, found.length - 1)].text}</p>
        </div>
      ) : as === 'grid' ? (
        <div className="md-grid-room">
          <div className="md-grid">
            {found.slice((shown - 1) * PER_PAGE, shown * PER_PAGE).map((w) => (
              <Card key={w.id} work={w} actions={actions(w)} />
            ))}
          </div>
          {pages > 1 && (
            <Part is="glass-pagination">
              <GlassPagination
                label="More paintings"
                page={shown}
                pages={pages}
                onChange={(to) => {
                  setPage(to)
                  scrollTo({ top: 0 })
                }}
              />
            </Part>
          )}
        </div>
      ) : (
        <div className="md-list">
          <Part is="glass-table">
            <GlassTable
              label="Paintings"
              rows={found}
              selected={route}
              onSelect={(ids) => {
                for (const w of found) if (ids.includes(w.id) !== route.includes(w.id)) keep(w.id)
              }}
              columns={[
                { key: 'hour', title: 'Light', show: (w) => clock(w.hour) },
                {
                  key: 'title',
                  title: 'Painting',
                  show: (w) => (
                    <button type="button" className="md-link" onClick={() => go('work', w.id)}>
                      {w.title}
                    </button>
                  ),
                },
                ...(narrow
                  ? []
                  : [
                      { key: 'artist' as const, title: 'Painter' },
                      { key: 'made' as const, title: 'Year', show: (w: Work) => w.year },
                      { key: 'cm' as const, title: 'Size', align: 'end' as const, sorts: false, show: sizeOf },
                    ]),
              ]}
            />
          </Part>
        </div>
      )}

      <Part is="glass-drawer">
        <GlassDrawer open={drawer} onClose={() => setDrawer(false)} title="Filters" side={narrow ? 'bottom' : 'right'}>
          <div className="md-filters">
            {narrow && (
              <Part is="glass-chips">
                <GlassChips label="Rooms" options={ROOMS.map((r) => ({ value: r.id, label: r.title }))} value={rooms} onChange={setRooms} />
              </Part>
            )}
            <Part is="glass-select">
              <GlassSelect
                label="Hang them by"
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'hour', label: 'The hour of their light' },
                  { value: 'year', label: 'The year' },
                  { value: 'size', label: 'Size, the largest first' },
                  { value: 'painter', label: 'The name of the painter' },
                ]}
              />
            </Part>
            <Part is="glass-picks">
              <GlassPicks label="Painters" options={PAINTERS} value={painters} onChange={setPainters} placeholder="All of them" />
            </Part>
            <Part is="glass-histogram">
              <GlassHistogram label="Painted between" values={WORKS.map((w) => w.made)} min={YEARS[0]} max={YEARS[1]} step={1} bars={20} value={years} onChange={setYears} count={(n) => `${n} of ${WORKS.length} paintings`} />
            </Part>
            <Part is="glass-checkbox">
              <GlassCheckbox label="Only my route" detail={`${route.length} paintings`} checked={kept} onChange={setKept} />
            </Part>
            <GlassButton tone="strong" onClick={() => setDrawer(false)}>
              {found.length ? `Show ${found.length} ${found.length === 1 ? 'painting' : 'paintings'}` : 'Nothing is left'}
            </GlassButton>
          </div>
        </GlassDrawer>
      </Part>
    </div>
  )
}

type Actions = { id: string; label: string; onSelect: () => void }[]

function Card({ work, actions }: { work: Work; actions: Actions }) {
  const { go } = useSite()
  const [there, setThere] = useState(false)
  const src = pictureOf(work.id, true)
  useEffect(() => {
    const picture = new Image()
    picture.onload = picture.onerror = () => setThere(true)
    picture.src = src
    return () => void (picture.onload = picture.onerror = null)
  }, [src])
  return (
    <Part is="glass-context">
      <GlassContext label={work.title} items={actions}>
        <Part is="glass-skeleton">
          <GlassSkeleton busy={!there} picture={240} lines={2}>
            {there && (
              <button type="button" className="md-card" onClick={() => go('work', work.id)}>
                <Painting work={work} small alt="" />
                <strong>{work.title}</strong>
                <span>
                  {work.artist}, {work.year}
                </span>
              </button>
            )}
          </GlassSkeleton>
        </Part>
      </GlassContext>
    </Part>
  )
}

/** All of them on one wall, each as large beside the others as it really is. */
function Wall({ works, actions, byHour }: { works: Work[]; actions: (w: Work) => Actions; byHour: boolean }) {
  const { go } = useSite()
  const wall = useRef<HTMLDivElement>(null)
  const [hour, setHour] = useState(works[0].hour)
  const led = useRef(0)
  const lead = () => void (led.current = performance.now() + 1600)
  const hand = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const pulled = useRef(false)

  /** Where the middle of each painting is on the wall. */
  const middles = () => [...wall.current!.querySelectorAll<HTMLElement>('.md-hung')].map((el) => el.offsetLeft + el.offsetWidth / 2)
  useLayoutEffect(() => {
    const el = wall.current!
    let frame = 0
    const read = () => {
      frame = 0
      if (performance.now() < led.current) return
      const all = middles()
      const room = el.scrollWidth - el.clientWidth
      // At the ends the first and the last are meant, though they never reach the middle.
      const x = el.scrollLeft + el.clientWidth * (room > 0 ? el.scrollLeft / room : 0.5)
      const next = all.findIndex((m) => m >= x)
      const k = next < 0 ? all.length - 1 : next
      const before = Math.max(0, k - 1)
      const share = all[k] === all[before] ? 0 : Math.max(0, (x - all[before]) / (all[k] - all[before]))
      setHour(Math.round((works[before].hour + (works[k].hour - works[before].hour) * share) * 4) / 4)
    }
    const later = () => (frame ||= requestAnimationFrame(read))
    read()
    el.addEventListener('scroll', later, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', later)
    }
  }, [works])
  const pull = (to: number) => {
    if (performance.now() > led.current) return
    setHour(to)
    const el = wall.current!
    const all = middles()
    const k = Math.min(works.length - 1, Math.max(1, works.findIndex((w) => w.hour >= to) < 0 ? works.length - 1 : works.findIndex((w) => w.hour >= to)))
    const [a, b] = [works[k - 1], works[k]]
    if (!a || !b) return
    const share = b.hour === a.hour ? 1 : Math.min(1, Math.max(0, (to - a.hour) / (b.hour - a.hour)))
    el.scrollLeft = all[k - 1] + (all[k] - all[k - 1]) * share - el.clientWidth / 2
  }
  return (
    <div className="md-wall">
      <div
        ref={wall}
        className="md-wall-run"
        tabIndex={0}
        role="region"
        aria-label="The wall, from left to right"
        onPointerDown={(e) => {
          pulled.current = false
          if (e.pointerType === 'mouse' && e.button === 0) hand.current = { x: e.clientX, from: e.currentTarget.scrollLeft, moved: false }
        }}
        onPointerMove={(e) => {
          const h = hand.current
          if (!h) return
          if (!e.buttons) return void (hand.current = null)
          if (!h.moved && Math.abs(e.clientX - h.x) < 5) return
          if (!h.moved) e.currentTarget.setPointerCapture(e.pointerId)
          h.moved = pulled.current = true
          e.currentTarget.scrollLeft = h.from - (e.clientX - h.x)
        }}
        onPointerUp={() => (hand.current = null)}
        onClickCapture={(e) => {
          if (!pulled.current) return
          e.preventDefault()
          e.stopPropagation()
          pulled.current = false
        }}
      >
        <ol>
          {works.map((w, i) => {
            const room = roomOf(w)
            const opens = byHour && (i === 0 || roomOf(works[i - 1]) !== room)
            return (
              <li key={w.id} className="md-hung" data-tall={w.cm[0] > 150 ? '' : undefined} style={{ '--h': w.cm[0], '--w': w.cm[1] } as CSSProperties}>
                {opens && <h2>{room.title}</h2>}
                <GlassContext label={w.title} items={actions(w)}>
                  <button type="button" onClick={() => go('work', w.id)}>
                    <Painting work={w} small={w.cm[1] < 130} alt="" loading={i > 6 ? 'lazy' : undefined} />
                    <span className="md-hung-label">
                      <b>{clock(w.hour)}</b>
                      <strong>{w.artist}</strong>
                      <em>{w.title}</em>
                      <span>{sizeOf(w)}</span>
                    </span>
                  </button>
                </GlassContext>
              </li>
            )
          })}
        </ol>
      </div>
      {byHour && works.length > 3 && (
        <div className="md-wall-scrub" onPointerDown={lead} onPointerMove={(e) => e.buttons && lead()} onPointerUp={lead} onKeyDown={lead}>
          <GlassRuler label="Walk along the wall" value={hour} onChange={pull} min={5} max={24} step={0.25} major={4} format={clock} mark={(v) => String(Math.round(v))} />
        </div>
      )}
    </div>
  )
}
