'use client'

import { useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSplitProps = Omit<ComponentProps<'div'>, 'children' | 'onChange'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'radius'> & {
    /** Exactly two. Each gets a pane of its own. */
    children: [ReactNode, ReactNode]
    /** Names the handle for screen readers. */
    label?: string
    /** The share of the first pane, in percent. */
    start?: number
    min?: number
    max?: number
    /** One above the other. */
    stacked?: boolean
    /** Called with the new share when the border has been moved. */
    onChange?: (share: number) => void
  }

/** The room between the panes, CSS px. */
const GAP = 16
/** How far past its limits the border gives way, CSS px. */
const GIVE = 34
/** The spring: how stiff it is, and how soon it is calm. Below 1 it swings past once. */
const STIFF = 15
const CALM = 0.62
/** The fastest a flick may go, CSS px a second. */
const FASTEST = 1500
/** How long the speed of the hand carries the border on, in seconds. */
const CARRY = 0.13

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const tracks = (at: number) => `minmax(0, ${at}fr) ${GAP}px minmax(0, ${100 - at}fr)`

/** Two panes that share their room. The border between them has weight: it can be flicked, and it gives way at its limits. */
export function GlassSplit({ children, label = 'Resize', start = 50, min = 20, max = 80, stacked = false, onChange, look, appearance, plain, radius = 22, className = '', style, ...rest }: GlassSplitProps) {
  const root = useRef<HTMLDivElement>(null)
  /** What it says to screen readers. The border itself moves without React. */
  const [share, setShare] = useState(start)
  const [first] = useState(() => tracks(start))
  const now = useRef({ min, max, stacked, onChange })
  now.current = { min, max, stacked, onChange }

  const border = useMemo(() => {
    let at = start
    let goal = start
    /** Percent a second. */
    let speed = 0
    let frame = 0
    let last = 0
    let grip: { id: number; off: number; trail: [number, number][] } | null = null
    /** At a limit, so that it is felt only once. */
    let held = false

    const px = () => Math.max(1, (now.current.stacked ? root.current!.offsetHeight : root.current!.offsetWidth) - GAP) / 100
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
    const put = () => {
      const el = root.current
      if (!el) return
      const { min, max } = now.current
      const over = (at < min ? at - min : Math.max(0, at - max)) * px()
      el.style.setProperty('--split', tracks(clamp(at, 0, 100)))
      // From -1, pressed against its smallest, to 1, against its largest.
      el.style.setProperty('--press', String(clamp(over / GIVE, -1, 1)))
      el.style.setProperty('--pace', String(Math.min(1, Math.abs(speed * px()) / 900)))
      schedule()
    }
    const step = (time: number) => {
      if (!root.current) return
      const dt = Math.min(0.032, last ? (time - last) / 1000 : 0.016)
      last = time
      if (grip) {
        // The hand has stopped, but not let go.
        speed *= Math.exp(-dt * 12)
      } else {
        // The exact solution of a damped spring, so that it is the same at 60 and 240 Hz.
        const turn = STIFF * Math.sqrt(1 - CALM * CALM)
        const off = at - goal
        const fade = Math.exp(-CALM * STIFF * dt)
        const [sin, cos] = [Math.sin(turn * dt), Math.cos(turn * dt)]
        at = goal + fade * (off * cos + ((speed + CALM * STIFF * off) / turn) * sin)
        speed = fade * (speed * cos - ((STIFF * STIFF * off + CALM * STIFF * speed) / turn) * sin)
      }
      if (Math.abs(speed * px()) < 4 && (grip || Math.abs(at - goal) * px() < 0.2)) {
        speed = 0
        if (!grip) at = goal
        frame = last = 0
      } else frame = requestAnimationFrame(step)
      put()
    }
    const run = () => {
      if (still()) {
        speed = 0
        if (!grip) at = goal
        put()
      } else frame ||= requestAnimationFrame(step)
    }
    const go = (to: number) => {
      goal = clamp(to, now.current.min, now.current.max)
      setShare(goal)
      run()
      now.current.onChange?.(Math.round(goal * 10) / 10)
    }
    const point = (e: PointerEvent) => {
      const box = root.current!.getBoundingClientRect()
      return (now.current.stacked ? e.clientY - box.y : e.clientX - box.x) / px()
    }
    return {
      by: (step: number) => go(goal + step),
      go,
      take(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        grip = { id: e.pointerId, off: at - point(e), trail: [] }
        // Caught on its way, it stops in the hand.
        speed = 0
        goal = clamp(at, now.current.min, now.current.max)
      },
      drag(e: PointerEvent) {
        if (grip?.id !== e.pointerId) return
        const { min, max } = now.current
        const to = point(e) + grip.off
        const over = (to < min ? to - min : Math.max(0, to - max)) * px()
        goal = clamp(to, min, max)
        // It gives way less and less.
        const give = still() ? 0 : Math.sign(over) * GIVE * (1 - Math.exp(-Math.abs(over) / 90))
        if (over && !held) navigator.vibrate?.(8)
        held = !!over
        at = goal + give / px()
        const { trail } = grip
        trail.push([e.timeStamp, at])
        while (trail.length > 2 && e.timeStamp - trail[0][0] > 80) trail.shift()
        const time = (e.timeStamp - trail[0][0]) / 1000
        speed = time > 0 ? clamp((at - trail[0][1]) / time, -FASTEST / px(), FASTEST / px()) : 0
        setShare(goal)
        put()
        run()
      },
      drop(e: PointerEvent) {
        if (grip?.id !== e.pointerId) return
        const { trail } = grip
        grip = null
        held = false
        // Only pressed, not moved.
        if (!trail.length) return go(at)
        if (e.timeStamp - trail[trail.length - 1][0] > 90 || still()) speed = 0
        // It goes on with the speed of the hand.
        go(goal + speed * CARRY)
      },
      stop() {
        cancelAnimationFrame(frame)
        frame = last = 0
      },
    }
  }, [])
  useLayoutEffect(() => border.stop, [border])

  const onKeyDown = (e: KeyboardEvent) => {
    const [less, more] = stacked ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
    const does = { [less]: () => border.by(-4), [more]: () => border.by(4), Home: () => border.go(min), End: () => border.go(max), Enter: () => border.go(start) }[e.key]
    if (!does) return
    e.preventDefault()
    does()
  }
  const glass = { look, appearance, plain, radius }
  return (
    <div {...rest} ref={root} className={`glass-split ${className}`} data-stacked={stacked ? '' : undefined} style={{ ...style, '--split': first } as CSSProperties}>
      <GlassPane {...glass} className="glass-split-pane">
        {children[0]}
      </GlassPane>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={stacked ? 'horizontal' : 'vertical'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(share)}
        className="glass-split-handle"
        onKeyDown={onKeyDown}
        onDoubleClick={() => border.go(start)}
        onPointerDown={border.take}
        onPointerMove={border.drag}
        onLostPointerCapture={border.drop}
      />
      <GlassPane {...glass} className="glass-split-pane">
        {children[1]}
      </GlassPane>
    </div>
  )
}
