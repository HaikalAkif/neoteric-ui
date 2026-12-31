import { Link, useNavigate } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'

import { GlassScene } from '@/components/neoteric/glass-scene'

import { pages } from '../docs/content'
import { demos } from '../docs/demos'
import { BACKDROPS, type Backdrop } from './backdrops'
import { BackdropChoice } from './demo-bar'
import { morph } from './morph'
import { useTheme } from './theme'

/** Two bands of stacks: how wide each is, and what stands in it. Nothing that opens downwards, since a band ends at its edge. */
const BANDS: [number, string[]][][] = [
  [
    [340, ['metric', 'slider']],
    [400, ['player', 'toolbar']],
    [460, ['rings']],
    [360, ['controls']],
    [460, ['dock', 'heatmap']],
    [380, ['wallet']],
    [340, ['tilt']],
    [400, ['checklist', 'reactions']],
    [420, ['donut']],
  ],
  [
    [360, ['calendar']],
    [560, ['line', 'segmented']],
    [340, ['dial', 'countdown']],
    [340, ['color']],
    [440, ['ticket', 'stepper']],
    [420, ['bars', 'breadcrumbs']],
    [360, ['gauge', 'switch']],
    [420, ['chat']],
    [380, ['usage', 'rating']],
  ],
]
/** The stack that stands in the middle of each band at first. */
const MIDDLE = [2, 5]
const MOST = Math.max(...BANDS.flatMap((stacks, i) => stacks.map((_, at) => Math.abs(at - MIDDLE[i]))))
const Lost = () => null
const parts = Object.fromEntries(BANDS.flat().flatMap(([, names]) => names.map((name) => [name, lazy(() => demos[`glass-${name}`]().catch(() => ({ default: Lost })))])))
const titleOf = (name: string) => pages.find((page) => page.demo === `glass-${name}`)!.title

function Piece({ name }: { name: string }) {
  const own = useRef<HTMLDivElement>(null)
  const go = useNavigate()
  const Demo = parts[name]
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    morph(own.current, () => go({ to: '/docs/$slug', params: { slug: `glass-${name}` } }))
  }
  return (
    <div className="live-piece" data-piece={name}>
      <div ref={own} className="live-part">
        <Suspense>
          <Demo />
        </Suspense>
      </div>
      <Link to="/docs/$slug" params={{ slug: `glass-${name}` }} className="live-name" onClick={open}>
        {titleOf(name)}
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 11 11 5M6 5h5v5" />
        </svg>
      </Link>
    </div>
  )
}

/** The components at work over one landscape, from edge to edge. The bands pass each other as the page scrolls, and can be pulled along by hand. */
export default function LiveWall({ backdrop, onBackdrop }: { backdrop: Backdrop | 'mix'; onBackdrop: (name: Backdrop | 'mix') => void }) {
  const theme = useTheme()
  const room = useRef<HTMLDivElement>(null)
  // All of them at once would hold up the page. They start from the middle outwards, with a pause in which the page can answer.
  const [reach, setReach] = useState(0)
  useEffect(() => {
    if (reach >= MOST) return
    const next = setTimeout(() => setReach(reach + 1), 120)
    return () => clearTimeout(next)
  }, [reach])
  useEffect(() => {
    const bands = [...room.current!.querySelectorAll<HTMLElement>('.live-band')].map((el, i) => ({ el, way: i % 2 ? -1 : 1, at: 0, set: 0, most: 0 }))
    const put = (band: (typeof bands)[number], at: number) => {
      band.at = Math.min(band.most, Math.max(0, at))
      band.el.scrollLeft = band.set = band.at
    }
    const measure = () => bands.forEach((band) => (band.most = band.el.scrollWidth - band.el.clientWidth))
    measure()
    // One whole stack stands in the middle, and both ends go on past the screen.
    for (const band of bands) {
      const one = band.el.children[MIDDLE[bands.indexOf(band)]] as HTMLElement
      put(band, one.offsetLeft + one.offsetWidth / 2 - band.el.clientWidth / 2)
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let [last, frame] = [scrollY, 0]
    // To drift is to bend all the glass anew in every frame. Where that comes late, the bands stand still and the page scrolls smoothly.
    const pace = { at: 0, late: 0 }
    const late = (now: number) => {
      const gap = now - pace.at
      pace.at = now
      // A single late frame is nothing. It counts when most of them are.
      if (gap < 400) pace.late = Math.max(0, pace.late + (gap > 36 ? 1 : -1))
      return pace.late > 7
    }
    const drift = (now: number) => {
      frame = 0
      const by = scrollY - last
      last = scrollY
      const box = room.current!.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight) return void (pace.at = 0)
      if (late(now)) return removeEventListener('scroll', later)
      // All is read before anything moves, so that the page is laid out once.
      const lefts = bands.map((band) => band.el.scrollLeft)
      bands.forEach((band, i) => {
        // Whoever has pulled it along goes on from there.
        if (Math.abs(lefts[i] - band.set) > 2) band.at = lefts[i]
        put(band, band.at + by * 0.55 * band.way)
      })
    }
    const later = () => void (frame ||= requestAnimationFrame(drift))
    addEventListener('scroll', later, { passive: true })
    addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', later)
      removeEventListener('resize', measure)
    }
  }, [])
  return (
    <GlassScene paint={BACKDROPS[backdrop === 'mix' ? 'dunes' : backdrop][theme]} appearance={theme} className="live-scene">
      <div ref={room} className="live-bands">
        {BANDS.map((stacks, i) => (
          <div key={i} className="live-band">
            {stacks.map(([width, names], at) => (
              <div key={names[0]} className="live-stack" style={{ '--w': `${width}px` } as CSSProperties}>
                {Math.abs(at - MIDDLE[i]) <= reach && names.map((name) => <Piece key={name} name={name} />)}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="live-choice wall-backdrops">
        <BackdropChoice value={backdrop} onChange={onBackdrop} />
      </div>
    </GlassScene>
  )
}
