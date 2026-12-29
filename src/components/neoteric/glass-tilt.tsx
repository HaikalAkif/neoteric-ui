'use client'

import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTiltProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'radius' | 'className' | 'style'> & {
  label: string
  children: ReactNode
  /** What is on the other side. With it the card gets a button to turn it over. */
  back?: ReactNode
  /** The most it leans, in degrees. */
  lean?: number
  /** The colours that run over it as it leans. */
  foil?: boolean
}

/** A card that leans towards the pointer while colours run over its foil, and turns over. */
export function GlassTilt({ label, children, back, lean = 11, foil = true, className = '', ...glass }: GlassTiltProps) {
  const card = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  const turned = useRef(false)
  const run = useRef({ frame: 0, last: 0, x: { at: 0, v: 0, to: 0 }, y: { at: 0, v: 0, to: 0 }, flip: { at: 0, v: 0, to: 0 } }).current
  const draw = () => {
    const el = card.current
    if (!el) return
    // At the edge the sides change places, so that the other one is never written backwards.
    const behind = run.flip.at > 90
    if (behind !== turned.current) {
      turned.current = behind
      setOver(behind)
    }
    const flip = behind ? run.flip.at - 180 : run.flip.at
    el.style.transform = `perspective(900px) rotateX(${run.x.at.toFixed(2)}deg) rotateY(${(run.y.at + flip).toFixed(2)}deg)`
    el.style.setProperty('--foil-x', `${(50 + (run.y.at / lean) * 50).toFixed(1)}%`)
    el.style.setProperty('--foil-y', `${(50 - (run.x.at / lean) * 50).toFixed(1)}%`)
    el.style.setProperty('--foil', Math.min(1, (Math.hypot(run.x.at, run.y.at) / lean) * 1.4).toFixed(3))
    schedule()
  }
  const tick = (now: number) => {
    const dt = Math.min(0.032, run.last ? (now - run.last) / 1000 : 1 / 60)
    run.last = now
    let moving = false
    for (const [s, stiff, calm] of [[run.x, 150, 16], [run.y, 150, 16], [run.flip, 90, 13]] as const) {
      for (let i = 0; i < 3; i++) {
        s.v += (stiff * (s.to - s.at) - calm * s.v) * (dt / 3)
        s.at += s.v * (dt / 3)
      }
      if (Math.abs(s.to - s.at) < 0.02 && Math.abs(s.v) < 0.05) Object.assign(s, { at: s.to, v: 0 })
      else moving = true
    }
    draw()
    run.frame = moving ? requestAnimationFrame(tick) : 0
    if (!moving) run.last = 0
  }
  const wake = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Object.assign(run.flip, { at: run.flip.to, v: 0 })
      return draw()
    }
    if (!run.frame) run.frame = requestAnimationFrame(tick)
  }
  useLayoutEffect(() => () => cancelAnimationFrame(run.frame), [])
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    run.y.to = ((e.clientX - box.x) / box.width - 0.5) * 2 * lean
    run.x.to = -((e.clientY - box.y) / box.height - 0.5) * 2 * lean
    wake()
  }
  const rest = () => {
    run.x.to = run.y.to = 0
    wake()
  }
  return (
    <div className={`glass-tilt ${className}`} role="group" aria-label={label} onPointerMove={onPointerMove} onPointerLeave={rest} onPointerCancel={rest}>
      <GlassPane ref={card} radius={26} {...glass} className="glass-tilt-card" data-turns="">
        {foil && <div className="glass-tilt-foil" aria-hidden="true" />}
        <div className="glass-tilt-side" aria-live={back ? 'polite' : undefined}>
          {over ? back : children}
        </div>
        {back && (
          <button
            type="button"
            className="glass-icon-button"
            aria-label="Turn the card over"
            onClick={() => {
              run.flip.to = run.flip.to ? 0 : 180
              wake()
            }}
          >
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M16 9a6 6 0 0 0-11-2.500M4 11a6 6 0 0 0 11 2.500M5 3v3.500h3.500M15 17v-3.500h-3.500" />
            </svg>
          </button>
        )}
      </GlassPane>
    </div>
  )
}
