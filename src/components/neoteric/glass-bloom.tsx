'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassBloomItem = { id: string; label: string; icon: ReactNode; onSelect: () => void }
export type GlassBloomProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** Three to six. */
  items: GlassBloomItem[]
  /** The sign on the button: a plus that turns if left out. */
  icon?: ReactNode
  /** Where they go: around the top, or into a corner. */
  to?: 'top' | 'top-left' | 'top-right'
}

const ARC = { top: [200, 340], 'top-left': [180, 270], 'top-right': [270, 360] } as const

/** One round button whose actions bud off around it. Press and choose, or hold, slide to one and let go. */
export function GlassBloom({ label, items, icon, to = 'top', className = '', style, ...glass }: GlassBloomProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [over, setOver] = useState(-1)
  const hand = useRef<{ id: number; x: number; y: number; was: boolean; slid: boolean } | null>(null)
  const [from, till] = ARC[to]
  // As far out as they need to be, so that neighbours do not touch.
  const span = ((till - from) * Math.PI) / 180
  const far = Math.max(92, items.length > 1 ? (62 * (items.length - 1)) / span : 0)
  const spots = items.map((_, i) => {
    const turn = ((from + (items.length > 1 ? (i / (items.length - 1)) * (till - from) : (till - from) / 2)) * Math.PI) / 180
    return [Math.cos(turn) * far, Math.sin(turn) * far] as const
  })
  const main = () => root.current!.querySelector<HTMLElement>(':scope > .glass-bloom-main')!
  const set = (next: boolean, refocus = false) => {
    setOpen(next)
    setOver(-1)
    follow(760)
    if (refocus) main().focus()
  }
  const take = (i: number) => {
    set(false, root.current!.contains(document.activeElement))
    items[i].onSelect()
  }
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && set(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])
  const under = (e: PointerEvent) => {
    const box = main().getBoundingClientRect()
    const [x, y] = [e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2]
    if (Math.hypot(x, y) < 44) return -1
    const gaps = spots.map(([sx, sy]) => Math.hypot(sx - x, sy - y))
    const best = gaps.indexOf(Math.min(...gaps))
    return gaps[best] < 60 ? best : -1
  }
  const end = (e: PointerEvent, taken: boolean) => {
    const h = hand.current
    if (h?.id !== e.pointerId) return
    hand.current = null
    if (h.slid) {
      const i = taken ? under(e) : -1
      if (i >= 0) take(i)
      else set(false)
    } else if (h.was) set(false)
  }
  return (
    <div
      ref={root}
      className={`glass-bloom ${className}`}
      data-open={open ? '' : undefined}
      style={style}
      onKeyDown={(e) => {
        if (!open) return
        if (e.key === 'Escape') {
          e.stopPropagation()
          return set(false, true)
        }
        const all = [...root.current!.querySelectorAll<HTMLElement>('.glass-bloom-item')]
        const now = all.indexOf(document.activeElement as HTMLElement)
        const next = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: all.length - 1 }[e.key]
        if (next === undefined) return
        e.preventDefault()
        all[(Math.max(next, now < 0 ? 0 : next) + all.length) % all.length].focus()
      }}
      onBlur={(e) => open && e.relatedTarget && !root.current!.contains(e.relatedTarget) && set(false)}
    >
      <div id={id} role="group" aria-label={label} inert={!open}>
        {items.map((item, i) => (
          <GlassPane
            key={item.id}
            as="button"
            radius={999}
            {...glass}
            {...({ type: 'button' } as object)}
            aria-label={item.label}
            className="glass-bloom-item"
            data-over={over === i ? '' : undefined}
            style={{ '--x': `${spots[i][0].toFixed(1)}px`, '--y': `${spots[i][1].toFixed(1)}px`, '--i': i } as CSSProperties}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(i)}
            onPointerLeave={() => !hand.current && setOver(-1)}
            onFocus={() => setOver(i)}
            onClick={() => take(i)}
          >
            {item.icon}
          </GlassPane>
        ))}
      </div>
      {open && over >= 0 && (
        <GlassPane key={over} radius={14} {...glass} className="glass-bloom-name" style={{ bottom: far + 76 }} aria-hidden="true">
          {items[over].label}
        </GlassPane>
      )}
      <GlassPane
        as="button"
        radius={999}
        {...glass}
        {...({ type: 'button' } as object)}
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        className="glass-bloom-main"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          hand.current = { id: e.pointerId, x: e.clientX, y: e.clientY, was: open, slid: false }
          if (!open) set(true)
        }}
        onPointerMove={(e) => {
          const h = hand.current
          if (h?.id !== e.pointerId) return
          if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 14) h.slid = true
          if (h.slid) setOver(under(e))
        }}
        onPointerUp={(e) => end(e, true)}
        onPointerCancel={(e) => end(e, false)}
        // Only the keyboard and screen readers: a pointer was heard above.
        onClick={(e) => e.detail === 0 && set(!open)}
      >
        {icon ?? (
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
      </GlassPane>
    </div>
  )
}
