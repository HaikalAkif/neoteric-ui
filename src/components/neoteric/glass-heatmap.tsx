'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useQuiet } from './use-chart'

export type GlassHeatmapProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** The last day. */
  to: Date
  /** One value for each day up to `to`, oldest first. */
  values: number[]
  /** A day in words: `(n) => n + ' dives'`. */
  format?: (value: number) => string
  /** 0 is Sunday. Monday by default. */
  weekStart?: number
  /** Such as `ms-MY`. The visitor's own by default. */
  locale?: string
  color?: string
}

const CELL = 16
const HEAD = 22

/** Many days at once, one square each. The lens goes to the day that is looked at. */
export function GlassHeatmap({ label, to, values, format = String, weekStart = 1, locale, color = 'var(--glass-c1)', className = '', style, ...glass }: GlassHeatmapProps) {
  const quiet = useQuiet(glass.appearance)
  const room = useRef<HTMLDivElement>(null)
  const [looked, setAt] = useState<number | null>(null)
  const [cell, setCell] = useState<HTMLElement | null>(null)
  const last = values.length - 1
  // There may be fewer days than a moment ago.
  const at = looked === null || last < 0 ? null : Math.min(last, looked)
  const end = `${to.getFullYear()}-${to.getMonth()}-${to.getDate()}`
  const { days, months, weeks } = useMemo(() => {
    const top = Math.max(1, ...values)
    const [y, m, d] = end.split('-').map(Number)
    const dayOf = (i: number) => new Date(y, m, d - (last - i), 12)
    const lead = (dayOf(0).getDay() - weekStart + 7) % 7
    const name = new Intl.DateTimeFormat(locale, { month: 'short' })
    const full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const days = values.map((v, i) => ({ x: Math.floor((i + lead) / 7) * CELL, y: HEAD + ((i + lead) % 7) * CELL, level: v ? Math.min(4, Math.ceil((v / top) * 4)) : 0, date: dayOf(i), text: full.format(dayOf(i)) }))
    const months = days.filter((one, i) => one.date.getDate() === 1 && (i > 20 || i === 0)).map((one) => ({ x: one.x, name: name.format(one.date) }))
    return { days, months, weeks: Math.floor((last + lead) / 7) + 1 }
  }, [values, end, weekStart, locale])
  // The newest days are in sight first.
  useEffect(() => void (room.current!.scrollLeft = room.current!.scrollWidth), [weeks])
  useLayoutEffect(schedule, [at])
  const look = (e: PointerEvent) => {
    const box = room.current!.firstElementChild!.getBoundingClientRect()
    const [x, y] = [Math.floor((e.clientX - box.x) / CELL) * CELL, HEAD + Math.floor((e.clientY - box.y - HEAD) / CELL) * CELL]
    const found = days.findIndex((d) => d.x === x && d.y === y)
    setAt(found < 0 ? null : found)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const now = at ?? last
    const next = { ArrowLeft: now - 7, ArrowRight: now + 7, ArrowUp: now - 1, ArrowDown: now + 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    if (next < 0 || next > last) return
    setAt(next)
    const [x, el] = [days[next].x, room.current!]
    if (x < el.scrollLeft + 24) el.scrollLeft = x - 24
    else if (x > el.scrollLeft + el.clientWidth - 40) el.scrollLeft = x - el.clientWidth + 40
  }
  const day = at === null ? null : days[at]
  const total = values.reduce((sum, v) => sum + v, 0)
  return (
    <GlassPane radius={26} lensRadius={6} optics={quiet} {...glass} role="group" aria-label={label} className={`glass-chart glass-heatmap ${className}`} style={{ '--heat': color, ...style } as CSSProperties} lensOn={day ? cell : null}>
      <h3>{label}</h3>
      <div ref={room} className="glass-heatmap-room" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={at ?? last} aria-valuetext={days.length ? `${days[at ?? last].text}: ${format(values[at ?? last])}` : undefined} onKeyDown={onKeyDown} onFocus={(e) => e.target.matches(':focus-visible') && setAt(at ?? last)} onBlur={() => setAt(null)} onPointerMove={look} onPointerDown={look} onPointerLeave={() => setAt(null)}>
        <div style={{ width: weeks * CELL, height: HEAD + 7 * CELL }}>
          <svg width={weeks * CELL} height={HEAD + 7 * CELL} aria-hidden="true">
            {months.map((m) => (
              <text key={m.x} x={m.x + 1} y="12">
                {m.name}
              </text>
            ))}
            {days.map((d, i) => (
              <rect key={i} x={d.x + 1.500} y={d.y + 1.500} width={CELL - 3} height={CELL - 3} rx="3.500" data-level={d.level} />
            ))}
          </svg>
          {day && <div ref={setCell} className="glass-heatmap-at" data-lens-on="" style={{ left: day.x - 3, top: day.y - 3 }} />}
        </div>
      </div>
      <div className="glass-heatmap-foot">
        <p aria-hidden="true">{day ? `${format(values[at!])}, ${day.text}` : `${format(total)} in all`}</p>
        <span aria-hidden="true">
          Less
          <svg width={CELL * 5} height={CELL}>
            {[0, 1, 2, 3, 4].map((level) => (
              <rect key={level} x={level * CELL + 1.500} y="1.500" width={CELL - 3} height={CELL - 3} rx="3.500" data-level={level} />
            ))}
          </svg>
          More
        </span>
      </div>
    </GlassPane>
  )
}
