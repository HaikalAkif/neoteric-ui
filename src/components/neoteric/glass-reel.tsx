'use client'

import { useContext, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassReelOption = { value: string; label: string; /** Read aloud in place of the label. */ name?: string }
export type GlassWheel = {
  /** What is chosen on it, such as `Hour`. */
  label: string
  options: GlassReelOption[]
  value: string
  onChange: (value: string) => void
  /** Goes round and round. It needs nine options or more. */
  loop?: boolean
}
export type GlassReelProps = Omit<GlassPaneProps, 'children' | 'lensOn'> & { label: string; wheels: GlassWheel[] }

/** Height of a row in CSS px, as in glass.css. */
const ROW = 40
const TURN = 22
/** Rows in sight above and below the middle one. */
const SEEN = 4
const RADIUS = ROW / 2 / Math.tan((TURN * Math.PI) / 360)
const cos = (deg: number) => Math.cos((deg * Math.PI) / 180)
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))
/** Past the end a wheel gives way less and less, and never more than a row and a half. */
const give = (over: number) => (1.5 * over) / (over + 2.5)
const plain = (text: string) => text.toLowerCase().replace(/^0+(?=\d)/, '')

function Wheel({ label, options, value, onChange, loop: wanted }: GlassWheel) {
  const element = useRef<HTMLDivElement>(null)
  const count = options.length
  const loop = !!wanted && count > SEEN * 2
  const chosen = Math.max(0, options.findIndex((o) => o.value === value))
  /** Everything is counted in rows. A wheel that goes round counts on, past its last option. */
  const m = useRef({ at: chosen, speed: 0, goal: chosen, pull: 14, frame: 0, count, idle: 0 }).current
  const grip = useRef<{ id: number; y: number; at: number; moved: boolean; trail: { t: number; y: number }[] } | null>(null)
  const typed = useRef({ text: '', when: 0 })
  const [middle, setMiddle] = useState(chosen)
  const [asked, setAsked] = useState(0)

  const option = (row: number) => options[((row % count) + count) % count]
  const keep = (row: number) => (loop ? row : clamp(row, 0, count - 1))
  /** The row of option `i` that is the fewest turns away from `from`. */
  const nearest = (i: number, from: number) => (loop ? i + Math.round((from - i) / count) * count : i)

  const place = () => {
    for (const row of element.current?.querySelectorAll<HTMLElement>('[data-row]') ?? []) {
      const turned = (Number(row.dataset.row) - m.at) * TURN
      const near = Math.abs(turned) < 88
      row.style.visibility = near ? '' : 'hidden'
      row.style.opacity = near ? String(cos(turned) ** 1.4) : ''
      row.style.transform = `rotateX(${-turned}deg) translateZ(${RADIUS}px)`
    }
    setMiddle(Math.round(m.at))
  }
  const stop = () => {
    cancelAnimationFrame(m.frame)
    m.frame = 0
  }
  const glide = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      m.at = m.goal
      m.speed = 0
      return place()
    }
    if (m.frame) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = clamp((now - last) / 1000, 0, 0.05)
      last = now
      // A spring that does not swing, solved exactly: the same at 60 and 240 Hz.
      const off = m.at - m.goal
      const c = m.speed + m.pull * off
      const decay = Math.exp(-m.pull * dt)
      m.at = m.goal + (off + c * dt) * decay
      m.speed = (m.speed - m.pull * c * dt) * decay
      const rests = Math.abs(m.at - m.goal) < 0.002 && Math.abs(m.speed) < 0.05
      if (rests) {
        m.at = m.goal
        m.speed = 0
      }
      m.frame = rests ? 0 : requestAnimationFrame(step)
      place()
    }
    m.frame = requestAnimationFrame(step)
  }
  const choose = (row: number, pull = 14) => {
    m.goal = keep(row)
    m.pull = pull
    glide()
    const next = option(m.goal).value
    if (next === value) return
    onChange(next)
    setAsked((n) => n + 1)
  }
  /** Lets it run on at `speed`, in rows a second, and land on a row. */
  const settle = (speed: number) => {
    m.speed = speed
    const row = keep(Math.round(m.at + speed * 0.3))
    choose(row, Math.abs(speed) < 3 ? 12 : clamp(speed / (row - m.at || 1), 5, 14))
  }

  // The value is the app's: the wheel turns to it, also where the app took another one than was asked for.
  useLayoutEffect(() => {
    if (m.count !== count) {
      const turns = Math.floor(m.goal / m.count) * m.count
      m.at -= turns
      m.goal -= turns
      m.count = count
    }
    if (!grip.current) {
      const goal = nearest(chosen, m.goal)
      if (goal !== m.goal || goal !== m.at) {
        if (goal !== m.goal) m.pull = 10
        m.goal = goal
        glide()
      }
    }
  }, [chosen, count, asked])
  useLayoutEffect(place)

  const latest = useRef({ choose, settle })
  latest.current = { choose, settle }
  useEffect(() => {
    const el = element.current!
    // Only the wheel in use takes the scrolling, so that a page scrolls on past it.
    const onWheel = (e: WheelEvent) => {
      if (document.activeElement !== el || e.ctrlKey || !e.deltaY) return
      e.preventDefault()
      e.stopPropagation()
      const notch = e.deltaMode !== 0 || Math.abs(e.deltaY) >= 80
      if (notch) return latest.current.choose(m.goal + Math.sign(e.deltaY))
      stop()
      m.at = keep(m.at + e.deltaY / ROW)
      place()
      clearTimeout(m.idle)
      m.idle = window.setTimeout(() => latest.current.settle(0), 90)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      clearTimeout(m.idle)
      stop()
    }
  }, [])

  const pointer = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      clearTimeout(m.idle)
      // A press on a turning wheel stops it, and chooses nothing else.
      grip.current = { id: e.pointerId, y: e.clientY, at: m.at, moved: m.frame !== 0, trail: [] }
      stop()
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      if (g?.id !== e.pointerId) return
      const by = (g.y - e.clientY) / ROW
      if (Math.abs(by) > 0.1) g.moved = true
      if (!g.moved) return
      const to = g.at + by
      const end = keep(to)
      m.at = end + Math.sign(to - end) * give(Math.abs(to - end))
      g.trail = [...g.trail.filter((p) => e.timeStamp - p.t < 80), { t: e.timeStamp, y: e.clientY }]
      place()
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      if (g?.id !== e.pointerId) return
      grip.current = null
      if (!g.moved) {
        const box = e.currentTarget.getBoundingClientRect()
        const up = clamp((e.clientY - box.y - box.height / 2) / RADIUS, -1, 1)
        return choose(Math.round(m.at) + Math.round((Math.asin(up) * 180) / Math.PI / TURN))
      }
      const [first, last] = [g.trail[0], g.trail.at(-1)]
      const fresh = first && last && last.t > first.t && e.timeStamp - last.t < 60
      settle(fresh ? clamp(((first.y - last.y) / ROW / (last.t - first.t)) * 1000, -60, 60) : 0)
    },
    onLostPointerCapture() {
      if (!grip.current) return
      grip.current = null
      settle(0)
    },
  }
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const beside = (by: number) => {
      const all = [...e.currentTarget.parentElement!.querySelectorAll<HTMLElement>('[role="spinbutton"]')]
      all[all.indexOf(e.currentTarget) + by]?.focus()
    }
    const keys: Record<string, () => void> = {
      ArrowUp: () => choose(m.goal + 1),
      ArrowDown: () => choose(m.goal - 1),
      PageUp: () => choose(m.goal + 5),
      PageDown: () => choose(m.goal - 5),
      Home: () => choose(nearest(0, m.goal)),
      End: () => choose(nearest(count - 1, m.goal)),
      ArrowLeft: () => beside(-1),
      ArrowRight: () => beside(1),
    }
    if (keys[e.key]) {
      e.preventDefault()
      return keys[e.key]()
    }
    if (e.key.length !== 1 || e.key === ' ') return
    e.preventDefault()
    const t = typed.current
    const look = (text: string) => {
      const exact = options.findIndex((o) => plain(o.label) === plain(text))
      return exact < 0 ? options.findIndex((o) => plain(o.label).startsWith(plain(text))) : exact
    }
    t.text = e.timeStamp - t.when < 1000 && look(t.text + e.key) >= 0 ? t.text + e.key : e.key
    t.when = e.timeStamp
    const found = look(t.text)
    if (found >= 0) choose(nearest(found, m.goal))
  }

  const now = options[chosen]
  const longest = options.reduce((a, o) => (o.label.length > a.length ? o.label : a), '')
  const rows = Array.from({ length: SEEN * 2 + 3 }, (_, i) => middle - SEEN - 1 + i).filter((row) => keep(row) === row)
  return (
    <div ref={element} className="glass-wheel" role="spinbutton" tabIndex={0} aria-label={label} aria-valuenow={chosen + 1} aria-valuemin={1} aria-valuemax={count} aria-valuetext={now?.name ?? now?.label} onKeyDown={onKeyDown} {...pointer}>
      <span className="glass-wheel-room" aria-hidden="true">
        {longest}
      </span>
      <div className="glass-wheel-drum" aria-hidden="true">
        {rows.map((row) => (
          <span key={row} data-row={row}>
            {option(row).label}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Wheels side by side that turn under one lens. A flick sends them on, and they land on a row. */
export function GlassReel({ label, wheels, className = '', ...pane }: GlassReelProps) {
  const inside = useContext(InPane)
  const [band, setBand] = useState<HTMLElement | null>(null)
  const body = (
    <>
      <span ref={setBand} className="glass-reel-band" data-lens-on="" />
      {wheels.map((wheel) => (
        <Wheel key={wheel.label} {...wheel} />
      ))}
    </>
  )
  if (inside)
    return (
      <div role="group" aria-label={label} className={`glass-reel ${className}`} data-inside="">
        {body}
      </div>
    )
  return (
    <GlassPane radius={24} lensRadius={14} {...pane} role="group" aria-label={label} className={`glass-reel ${className}`} lensOn={band}>
      {body}
    </GlassPane>
  )
}
