'use client'

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

import { cutAtScreen } from './engine/place'
import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTicketProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  children: ReactNode
  /** What is on the part that comes off. */
  stub: ReactNode
  /** Whether it has come off. */
  torn: boolean
  onTear: () => void
  /** On the button for the keyboard. */
  action?: string
}

const HOLES = 11
/** How far the hand goes to tear all of it, CSS px. */
const FAR = 130

/** A ticket whose stub tears off along its holes, one after the other. Let go too early, and it settles back. */
export function GlassTicket({ label, children, stub, torn, onTear, action = 'Tear off', className = '', style, ...glass }: GlassTicketProps) {
  const root = useRef<HTMLDivElement>(null)
  const part = useRef<HTMLDivElement>(null)
  const [broken, setBroken] = useState(0)
  const run = useRef({ at: 0, v: 0, frame: 0, last: 0, broken: 0, hand: null as null | { id: number; x: number; y: number } }).current
  const draw = () => {
    if (!part.current) return
    part.current.style.transform = run.at ? `translate(${(run.at * 9).toFixed(2)}px, ${(run.at * 3).toFixed(2)}px) rotate(${(run.at * 9).toFixed(2)}deg)` : ''
    schedule()
  }
  const breakTo = (n: number) => {
    if (n === run.broken) return
    if (n > run.broken) navigator.vibrate?.(4)
    run.broken = n
    setBroken(n)
  }
  const back = (now: number) => {
    const dt = Math.min(0.032, run.last ? (now - run.last) / 1000 : 1 / 60)
    run.last = now
    run.v += (-210 * run.at - 15 * run.v) * dt
    run.at += run.v * dt
    const rests = Math.abs(run.at) < 0.004 && Math.abs(run.v) < 0.02
    if (rests) run.at = run.v = 0
    draw()
    run.frame = rests ? 0 : requestAnimationFrame(back)
    if (rests) {
      run.last = 0
      breakTo(0)
    }
  }
  const settle = () => {
    cancelAnimationFrame(run.frame)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      run.at = 0
      draw()
      return breakTo(0)
    }
    run.frame = requestAnimationFrame(back)
  }
  useLayoutEffect(() => () => cancelAnimationFrame(run.frame), [])
  // While the stub falls, its glass is drawn where it is.
  useEffect(() => {
    if (!torn) {
      run.at = 0
      breakTo(0)
      return draw()
    }
    let frame = 0
    const el = root.current!
    // The stub falls past the side. When it is down it goes back, unseen, so that it takes no room out there.
    cutAtScreen(el, true)
    const until = performance.now() + 900
    const keep = () => {
      schedule()
      if (performance.now() < until) return void (frame = requestAnimationFrame(keep))
      el.dataset.gone = ''
      cutAtScreen(el, false)
    }
    keep()
    return () => {
      cancelAnimationFrame(frame)
      delete el.dataset.gone
      cutAtScreen(el, false)
    }
  }, [torn])
  const tear = () => {
    run.hand = null
    breakTo(HOLES)
    onTear()
  }
  const onPointerMove = (e: PointerEvent) => {
    if (run.hand?.id !== e.pointerId || torn) return
    const pulled = Math.max(0, (e.clientX - run.hand.x) * 0.9 + Math.max(0, e.clientY - run.hand.y) * 0.45)
    run.at = Math.min(1, pulled / FAR)
    draw()
    breakTo(Math.floor(run.at * HOLES))
    if (run.at >= 1) tear()
  }
  const end = (e: PointerEvent) => {
    if (run.hand?.id !== e.pointerId) return
    run.hand = null
    if (!torn) settle()
  }
  return (
    <div ref={root} role="group" aria-label={label} className={`glass-ticket ${className}`} data-torn={torn ? '' : undefined} style={style}>
      <GlassPane radius={24} {...glass} className="glass-ticket-main">
        {children}
        <div className="glass-ticket-holes" aria-hidden="true">
          {Array.from({ length: HOLES }, (_, i) => (
            <i key={i} data-broken={i < broken || torn ? '' : undefined} />
          ))}
        </div>
      </GlassPane>
      <GlassPane
        ref={part}
        radius={24}
        {...glass}
        className="glass-ticket-stub"
        data-turns=""
        inert={torn}
        style={{ '--from': run.at } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button !== 0 || torn || (e.target as Element).closest('button')) return
          cancelAnimationFrame(run.frame)
          run.v = run.last = 0
          e.currentTarget.setPointerCapture(e.pointerId)
          run.hand = { id: e.pointerId, x: e.clientX - run.at * FAR, y: e.clientY }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {stub}
        <button type="button" onClick={tear}>
          {action}
        </button>
      </GlassPane>
    </div>
  )
}
