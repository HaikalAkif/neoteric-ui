'use client'

import { Children, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassButton } from './glass-button'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCarouselProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** One child to a slide. */
  children: ReactNode
  /** Name the slides for screen readers. */
  names?: string[]
  /** Runs when another slide is in front. */
  onChange?: (index: number) => void
}

/** Slides side by side. It scrolls like any page, so a finger, a wheel and a trackpad all work. */
export function GlassCarousel({ label, children, names, onChange, className = '', style, ...glass }: GlassCarouselProps) {
  const track = useRef<HTMLDivElement>(null)
  const slides = Children.toArray(children)
  const [at, setAt] = useState(0)
  const [ends, setEnds] = useState({ first: true, last: slides.length < 2 })
  const [dot, setDot] = useState<HTMLElement | null>(null)
  const told = useRef(0)

  const places = () => {
    const el = track.current!
    const start = (el.children[0] as HTMLElement).offsetLeft
    return [...el.children].map((li) => (li as HTMLElement).offsetLeft - start)
  }
  /** The slide that stands at the start. At the end that may be an earlier one than the last. */
  const front = () => {
    const x = track.current!.scrollLeft
    const all = places()
    return all.reduce((best, p, i) => (Math.abs(p - x) < Math.abs(all[best] - x) ? i : best), 0)
  }
  const read = () => {
    schedule()
    const el = track.current!
    if (!el.children.length) return
    const last = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
    const next = last && el.scrollWidth > el.clientWidth + 2 ? slides.length - 1 : front()
    setAt(next)
    setEnds((now) => (now.first === el.scrollLeft < 2 && now.last === last ? now : { first: el.scrollLeft < 2, last }))
    if (next !== told.current) {
      told.current = next
      onChange?.(next)
    }
  }
  const latest = useRef(read)
  useEffect(() => {
    latest.current = read
  })
  useLayoutEffect(() => {
    const size = new ResizeObserver(() => latest.current())
    size.observe(track.current!)
    return () => size.disconnect()
  }, [])
  const go = (to: number) => {
    const all = places()
    track.current!.scrollTo({ left: all[Math.min(all.length - 1, Math.max(0, to))], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== track.current) return
    const to = { ArrowLeft: front() - 1, ArrowRight: front() + 1, Home: 0, End: slides.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className={`glass-carousel ${className}`} style={style}>
      <div ref={track} role="group" className="glass-carousel-track" tabIndex={0} aria-label={`${label}, slides`} onScroll={read} onKeyDown={onKeyDown}>
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${names?.[i] ? `${names[i]}, ` : ''}${i + 1} of ${slides.length}`}>
            <GlassPane radius={26} {...glass} className="glass-carousel-slide">
              {slide}
            </GlassPane>
          </div>
        ))}
      </div>
      <div className="glass-carousel-row">
        <GlassButton {...glass} aria-label="Back" aria-disabled={ends.first || undefined} onClick={() => go(front() - 1)}>
          <Arrow d="M12 4.5 6.5 10l5.500 5.5" />
        </GlassButton>
        <GlassPane radius={18} lensRadius={12} {...glass} className="glass-carousel-dots" lensOn={dot}>
          {slides.map((_, i) => (
            <button key={i} type="button" ref={i === at ? setDot : undefined} data-lens-on={i === at ? '' : undefined} aria-label={names?.[i] ?? `Slide ${i + 1}`} aria-current={i === at || undefined} onClick={() => go(i)} />
          ))}
        </GlassPane>
        <GlassButton {...glass} aria-label="Next" aria-disabled={ends.last || undefined} onClick={() => go(front() + 1)}>
          <Arrow d="M8 4.5 13.5 10 8 15.5" />
        </GlassButton>
      </div>
    </div>
  )
}

function Arrow({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
