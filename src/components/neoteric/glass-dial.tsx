'use client'

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassDialProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** The value as it is shown and read aloud. */
  format?: (value: number) => string
  /** Across, CSS px. */
  size?: number
  disabled?: boolean
}

const SWEEP = 270
const TICKS = 45
const spin = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180

/** A knob to turn. The lens is its notch, and it stops at both ends. */
export function GlassDial({ label, value, onChange, min = 0, max = 100, step = 1, format = String, size = 184, disabled, className = '', style, ...glass }: GlassDialProps) {
  const element = useRef<HTMLDivElement>(null)
  const [notch, setNotch] = useState<HTMLElement | null>(null)
  const grip = useRef<{ id: number; angle: number; part: number; moved: boolean } | null>(null)
  const span = max - min || 1
  const part = Math.min(1, Math.max(0, (value - min) / span))
  const angle = part * SWEEP - SWEEP / 2

  const set = (to: number) => {
    const whole = min + Math.round((to - min) / step) * step
    const next = Number(Math.min(max, Math.max(min, whole)).toFixed(6))
    if (next !== value) onChange(next)
  }
  /** Degrees from the top, clockwise. */
  const angleOf = (e: PointerEvent) => {
    const box = element.current!.getBoundingClientRect()
    const [x, y] = [e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2]
    return { angle: (Math.atan2(x, -y) * 180) / Math.PI, far: Math.hypot(x, y) / (box.width / 2) }
  }
  const pointer = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0 || disabled) return
      e.currentTarget.setPointerCapture(e.pointerId)
      grip.current = { id: e.pointerId, angle: angleOf(e).angle, part, moved: false }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      if (g?.id !== e.pointerId) return
      const { angle: now, far } = angleOf(e)
      const by = spin(now - g.angle)
      // Near the middle a small move is a large angle.
      if (far < 0.12 || (!g.moved && Math.abs(by) < 3)) return
      g.moved = true
      g.angle = now
      // Counted by how far the hand has turned, so it cannot jump from one end to the other.
      g.part = Math.min(1, Math.max(0, g.part + by / SWEEP))
      set(min + g.part * span)
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      grip.current = null
      if (!g || g.moved) return
      const { angle: at, far } = angleOf(e)
      if (far > 0.5) set(min + Math.min(1, Math.max(0, (at + SWEEP / 2) / SWEEP)) * span)
    },
    onLostPointerCapture() {
      grip.current = null
    },
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const big = Math.max(step, span / 10)
    const to = { ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step, PageUp: value + big, PageDown: value - big, Home: min, End: max }[e.key]
    if (to === undefined || disabled) return
    e.preventDefault()
    set(to)
  }
  useLayoutEffect(schedule, [value])
  const latest = useRef(set)
  latest.current = set
  const now = useRef(value)
  now.current = value
  useEffect(() => {
    const el = element.current!
    // Only when it is in use, so that a page scrolls on past it.
    const onWheel = (e: WheelEvent) => {
      if (document.activeElement !== el || e.ctrlKey || !e.deltaY) return
      e.preventDefault()
      e.stopPropagation()
      latest.current(now.current - Math.sign(e.deltaY) * step)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [step])

  const at = (deg: number, r: number) => [50 + Math.sin((deg * Math.PI) / 180) * r, 50 - Math.cos((deg * Math.PI) / 180) * r]
  const [x, y] = at(angle, 31)
  return (
    <GlassPane radius={size / 2} lensRadius={18} {...glass} ref={element} role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-disabled={disabled || undefined} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)} className={`glass-dial ${className}`} style={{ width: size, height: size, ...style }} lensOn={notch} onKeyDown={onKeyDown} {...pointer}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({ length: TICKS }, (_, i) => {
          const share = i / (TICKS - 1)
          const deg = share * SWEEP - SWEEP / 2
          const [x1, y1] = at(deg, 43)
          const [x2, y2] = at(deg, 46.5)
          return <line key={i} {...{ x1, y1, x2, y2 }} data-lit={share <= part + 0.001 && part > 0 ? '' : undefined} />
        })}
      </svg>
      <span ref={setNotch} className="glass-dial-notch" data-lens-on="" style={{ left: `${x}%`, top: `${y}%` }} />
      <span className="glass-dial-value" aria-hidden="true">
        <strong>{format(value)}</strong>
        <span>{label}</span>
      </span>
    </GlassPane>
  )
}
