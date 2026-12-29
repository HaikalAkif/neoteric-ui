'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useWidth } from './use-chart'
import { useGlide } from './use-glide'

export type GlassCover = { id: string; title: string; detail?: string; /** Fills the cover: an image, or anything else. */ picture: ReactNode }
export type GlassCoverflowProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  covers: GlassCover[]
  /** Which one stands in front, from 0. */
  value: number
  onChange: (index: number) => void
  /** Runs when the one in front is pressed. */
  onOpen?: (index: number) => void
  /** The side of a cover, CSS px, where there is room for it. */
  size?: number
}

/** Pictures standing one behind the other. Throw them along, and the one in front turns to you and says its name. */
export function GlassCoverflow({ label, covers, value, onChange, onOpen, size: most = 240, className = '', style, ...glass }: GlassCoverflowProps) {
  const room = useRef<HTMLDivElement>(null)
  const width = useWidth(room)
  const size = Math.min(most, Math.max(150, width * 0.42))
  const [near, setNear] = useState<HTMLElement | null>(null)
  const dragged = useRef(false)
  const start = useRef(0)
  const { handlers, onKeyDown, go, by } = useGlide({
    last: covers.length - 1,
    at: value,
    size: size * 0.52,
    onStep: onChange,
    draw: (at) => {
      for (const [i, el] of [...room.current!.querySelectorAll<HTMLElement>('.glass-coverflow-one')].entries()) {
        const off = i - at
        const side = Math.max(-1, Math.min(1, off))
        const away = Math.abs(off)
        el.style.transform = `translate(-50%, 0) translateX(${(side * size * 0.56 + (off - side) * size * 0.27).toFixed(1)}px) translateZ(${(-Math.min(1, away) * size * 0.55 - Math.max(0, away - 1) * 36).toFixed(1)}px) rotateY(${(-side * 52).toFixed(2)}deg)`
        el.style.zIndex = String(100 - Math.round(away * 10))
        el.style.setProperty('--dim', Math.min(0.62, away * 0.3).toFixed(3))
        el.style.visibility = away > 5 ? 'hidden' : ''
      }
    },
  })
  // The keyboard stays with the cover in front.
  useLayoutEffect(() => {
    const now = document.activeElement
    if (now?.matches('.glass-coverflow-one') && room.current!.contains(now)) (room.current!.children[value] as HTMLElement | undefined)?.focus({ preventScroll: true })
  }, [value])
  const cover = covers[value]
  const arrow = (name: string, step: 1 | -1, path: string) => (
    <button type="button" className="glass-icon-button" aria-label={name} aria-disabled={!covers[value + step] || undefined} onClick={() => by(step)} onPointerEnter={(e) => e.pointerType === 'mouse' && covers[value + step] && setNear(e.currentTarget)} onPointerLeave={() => setNear(null)}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className={`glass-coverflow ${className}`} style={{ '--size': `${size}px`, ...style } as CSSProperties} onKeyDown={(e) => onKeyDown(e, 3)}>
      <div
        ref={room}
        className="glass-coverflow-room"
        {...handlers}
        onPointerDown={(e) => {
          start.current = e.clientX
          dragged.current = false
          handlers.onPointerDown(e)
        }}
        onPointerMove={(e) => {
          if (e.buttons && Math.abs(e.clientX - start.current) > 5) dragged.current = true
          handlers.onPointerMove(e)
        }}
      >
        {covers.map((c, i) => (
          <button key={c.id} type="button" className="glass-coverflow-one" tabIndex={i === value ? 0 : -1} aria-label={onOpen && i === value ? `Open ${c.title}` : c.title} aria-current={i === value || undefined} onClick={() => !dragged.current && (i === value ? onOpen?.(i) : go(i))}>
            {c.picture}
          </button>
        ))}
      </div>
      {cover && (
        <GlassPane radius={24} lensRadius={12} {...glass} className="glass-coverflow-plate" lensOn={near}>
          {arrow('Previous', -1, 'm10 3-5 5 5 5')}
          <p aria-live="polite">
            <strong key={cover.id}>{cover.title}</strong>
            {cover.detail && <small>{cover.detail}</small>}
          </p>
          {arrow('Next', 1, 'm6 3 5 5-5 5')}
        </GlassPane>
      )}
    </div>
  )
}
