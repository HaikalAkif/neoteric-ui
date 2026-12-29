'use client'

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCalendarProps = Omit<GlassPaneProps, 'children' | 'lensOn' | 'onChange'> & {
  label: string
  value: Date | null
  onChange: (day: Date) => void
  min?: Date
  max?: Date
  /** 0 is Sunday. Monday by default. */
  weekStart?: number
  /** Such as `ms-MY`. The visitor's own by default. */
  locale?: string
}

// Noon, so that a clock change never moves a day.
const day = (year: number, month: number, date: number) => new Date(year, month, date, 12)
const clean = (d: Date) => day(d.getFullYear(), d.getMonth(), d.getDate())
const same = (a: Date | null | undefined, b: Date) => !!a && clean(a).getTime() === clean(b).getTime()
const plus = (d: Date, days: number) => day(d.getFullYear(), d.getMonth(), d.getDate() + days)
/** The same date in another month, or its last day. */
const months = (d: Date, by: number) => {
  const last = day(d.getFullYear(), d.getMonth() + by + 1, 0).getDate()
  return day(d.getFullYear(), d.getMonth() + by, Math.min(d.getDate(), last))
}

/** One day from a month. The lens rests on the chosen day and follows the pointer. */
export function GlassCalendar({ label, value, onChange, min, max, weekStart = 1, locale, className = '', ...pane }: GlassCalendarProps) {
  const grid = useRef<HTMLTableElement>(null)
  const [at, setAt] = useState(() => {
    const first = clean(value ?? new Date())
    return min && first < clean(min) ? clean(min) : max && first > clean(max) ? clean(max) : first
  })
  const [near, setNear] = useState<string | null>(null)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const moved = useRef(false)

  const words = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      short: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      long: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
    }),
    [locale],
  )
  const inside = (d: Date) => (!min || clean(d) >= clean(min)) && (!max || clean(d) <= clean(max))
  const nearest = (d: Date) => (min && clean(d) < clean(min) ? clean(min) : max && clean(d) > clean(max) ? clean(max) : d)
  const year = at.getFullYear()
  const month = at.getMonth()
  const before = (day(year, month, 1).getDay() - weekStart + 7) % 7
  const length = day(year, month + 1, 0).getDate()
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => w * 7 + d - before + 1))

  const show = value && value.getFullYear() === year && value.getMonth() === month ? String(value.getDate()) : null
  useLayoutEffect(() => setOn(grid.current!.querySelector<HTMLElement>(`[data-day="${near ?? show}"]`)), [near, show, year, month])
  useLayoutEffect(() => {
    if (!moved.current) return
    moved.current = false
    grid.current!.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
  }, [at])

  const onKeyDown = (e: KeyboardEvent) => {
    const column = (at.getDay() - weekStart + 7) % 7
    const keys: Record<string, () => Date> = {
      ArrowLeft: () => plus(at, -1),
      ArrowRight: () => plus(at, 1),
      ArrowUp: () => plus(at, -7),
      ArrowDown: () => plus(at, 7),
      Home: () => plus(at, -column),
      End: () => plus(at, 6 - column),
      PageUp: () => months(at, e.shiftKey ? -12 : -1),
      PageDown: () => months(at, e.shiftKey ? 12 : 1),
    }
    const to = keys[e.key]?.()
    if (!to) return
    e.preventDefault()
    if (!inside(to)) return
    moved.current = true
    setNear(null)
    setAt(to)
  }
  const turn = (by: number) => {
    setNear(null)
    setAt(nearest(months(at, by)))
  }
  const arrow = (name: string, by: number, path: string, off: boolean) => (
    <button type="button" className="glass-icon-button" aria-label={name} aria-disabled={off || undefined} onClick={() => off || turn(by)}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
  return (
    <GlassPane radius={24} lensRadius={12} {...pane} role="group" aria-label={label} className={`glass-calendar ${className}`} lensOn={on}>
      <div className="glass-calendar-top">
        <strong aria-live="polite">{words.month.format(at)}</strong>
        {arrow('Previous month', -1, 'm10 3-5 5 5 5', !!min && day(year, month, 0) < clean(min))}
        {arrow('Next month', 1, 'm6 3 5 5-5 5', !!max && day(year, month + 1, 1) > clean(max))}
      </div>
      <table ref={grid} role="grid" aria-label={words.month.format(at)} onKeyDown={onKeyDown} onPointerLeave={() => setNear(null)}>
        <thead>
          <tr>
            {weeks[0].map((_, i) => {
              // 7 January 2024 was a Sunday.
              const name = day(2024, 0, 7 + weekStart + i)
              return (
                <th key={i} scope="col" abbr={words.long.format(name)}>
                  {words.short.format(name)}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((n) => {
                if (n < 1 || n > length) return <td key={n} />
                const date = day(year, month, n)
                return (
                  <td key={n} aria-selected={same(value, date)}>
                    <button
                      type="button"
                      data-day={n}
                      data-lens-on={(near ?? show) === String(n) ? '' : undefined}
                      data-today={same(new Date(), date) ? '' : undefined}
                      tabIndex={same(at, date) ? 0 : -1}
                      disabled={!inside(date)}
                      aria-label={words.full.format(date)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(String(n))}
                      onClick={() => {
                        setAt(date)
                        onChange(date)
                      }}
                    >
                      {n}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </GlassPane>
  )
}
