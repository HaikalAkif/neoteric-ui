'use client'

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useWidth } from './use-chart'

export type GlassDatesValue = { from: Date | null; to: Date | null }
export type GlassDatesProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: GlassDatesValue
  onChange: (value: GlassDatesValue) => void
  min?: Date
  max?: Date
  /** Days that cannot be taken. */
  taken?: (day: Date) => boolean
  /** 0 is Sunday. Monday by default. */
  weekStart?: number
  /** Such as `ms-MY`. The visitor's own by default. */
  locale?: string
  /** Two stand side by side where there is room for them. */
  months?: 1 | 2
  /** What the length is called: `(n) => n + ' nights'`. */
  nights?: (n: number) => string
}

// Noon, so that a clock change never moves a day.
const day = (year: number, month: number, date: number) => new Date(year, month, date, 12)
const clean = (d: Date) => day(d.getFullYear(), d.getMonth(), d.getDate())
const plus = (d: Date, days: number) => day(d.getFullYear(), d.getMonth(), d.getDate() + days)
const monthOf = (d: Date) => d.getFullYear() * 12 + d.getMonth()
const months = (d: Date, by: number) => day(d.getFullYear(), d.getMonth() + by, Math.min(d.getDate(), day(d.getFullYear(), d.getMonth() + by + 1, 0).getDate()))
const between = (a: Date, b: Date) => Math.round((+clean(b) - +clean(a)) / 864e5)
const idOf = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** From one day to another. One month, or two where there is room, with the days between drawn as one band. */
export function GlassDates({ label, value, onChange, min, max, taken, weekStart = 1, locale, months: count = 1, nights = (n) => `${n} ${n === 1 ? 'night' : 'nights'}`, className = '', ...glass }: GlassDatesProps) {
  const root = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const two = useWidth(room) >= 560 && count === 2
  const from = value.from && clean(value.from)
  const to = value.to && clean(value.to)
  const [at, setAt] = useState(() => {
    const first = from ?? clean(new Date())
    return min && first < clean(min) ? clean(min) : first
  })
  const [view, setView] = useState(() => monthOf(at))
  const [near, setNear] = useState<Date | null>(null)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const moved = useRef(false)
  const words = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      brief: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }),
      short: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      long: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
    }),
    [locale],
  )
  const free = (d: Date) => (!min || d >= clean(min)) && (!max || d <= clean(max)) && !taken?.(d)
  // While the second day is being looked for, the band reaches to the day under the pointer or the keyboard.
  const open = !!from && !to
  const end = to ?? (open && near && near > from ? near : null)
  const lensAt = near && (free(near) || open) ? near : (to ?? from)
  const shown = two ? [view, view + 1] : [view]

  useLayoutEffect(() => setOn(lensAt ? root.current!.querySelector<HTMLElement>(`[data-day="${idOf(lensAt)}"]`) : null), [lensAt && +lensAt, view, two])
  useLayoutEffect(() => {
    if (!moved.current) return
    moved.current = false
    root.current!.querySelector<HTMLElement>('[tabindex="0"][data-day]')?.focus()
  }, [at])

  // Two months have become one: the day that the keyboard is on stays in sight.
  useLayoutEffect(() => {
    const month = monthOf(at)
    if (month < view || month > shown.at(-1)!) setView(month)
  }, [two])

  const take = (d: Date) => {
    if (!free(d)) return
    setAt(d)
    if (!from || to || d <= from) return onChange({ from: d, to: null })
    // A stay cannot run over days that are gone: it starts anew instead.
    for (let i = 1; i < between(from, d); i++) if (!free(plus(from, i))) return onChange({ from: d, to: null })
    onChange({ from, to: d })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const column = (at.getDay() - weekStart + 7) % 7
    const keys: Record<string, () => Date> = { ArrowLeft: () => plus(at, -1), ArrowRight: () => plus(at, 1), ArrowUp: () => plus(at, -7), ArrowDown: () => plus(at, 7), Home: () => plus(at, -column), End: () => plus(at, 6 - column), PageUp: () => months(at, -1), PageDown: () => months(at, 1) }
    const next = keys[e.key]?.()
    if (!next) return
    e.preventDefault()
    if ((min && next < clean(min)) || (max && next > clean(max))) return
    moved.current = true
    setAt(next)
    setNear(next)
    const month = monthOf(next)
    if (month < view) setView(month)
    else if (month > shown.at(-1)!) setView(month - shown.length + 1)
  }
  const turn = (by: number) => {
    setNear(null)
    setView(view + by)
    const start = day(0, view + by, 1)
    start.setFullYear(Math.floor((view + by) / 12), (view + by) % 12)
    setAt(min && start < clean(min) ? clean(min) : start)
  }
  const arrow = (name: string, by: number, path: string, off: boolean) => (
    <button type="button" className="glass-icon-button" aria-label={name} aria-disabled={off || undefined} onClick={() => off || turn(by)}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
  const month = (index: number, place: number) => {
    const [year, m] = [Math.floor(index / 12), index % 12]
    const first = day(year, m, 1)
    const before = (first.getDay() - weekStart + 7) % 7
    const length = day(year, m + 1, 0).getDate()
    return (
      <div key={place}>
        <div className="glass-calendar-top">
          {place === 0 && arrow('Previous month', -1, 'm10 3-5 5 5 5', !!min && index <= monthOf(min))}
          <strong aria-live="polite">{words.month.format(first)}</strong>
          {place === shown.length - 1 && arrow('Next month', 1, 'm6 3 5 5-5 5', !!max && index >= monthOf(max))}
        </div>
        <table role="grid" aria-label={words.month.format(first)} onKeyDown={onKeyDown}>
          <thead>
            <tr>
              {Array.from({ length: 7 }, (_, i) => {
                // 7 January 2024 was a Sunday.
                const name = day(2024, 0, 7 + weekStart + i)
                return (
                  <th key={i} scope="col" abbr={words.long.format(name)}>
                    {words.short.format(name).slice(0, 2)}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, w) => (
              <tr key={w}>
                {Array.from({ length: 7 }, (_, d) => {
                  const n = w * 7 + d - before + 1
                  if (n < 1 || n > length) return <td key={d} />
                  const date = day(year, m, n)
                  const [isFrom, isTo] = [!!from && +from === +date, !!end && +end === +date]
                  const inside = !!from && !!end && date > from && date < end
                  return (
                    <td key={d} aria-selected={isFrom || inside || (!!to && +to === +date)} data-band={inside ? 'in' : isFrom && end ? 'from' : isTo ? 'to' : undefined}>
                      <button
                        type="button"
                        data-day={idOf(date)}
                        data-end={isFrom || (!!to && +to === +date) ? '' : undefined}
                        data-lens-on={lensAt && +lensAt === +date ? '' : undefined}
                        data-today={+clean(new Date()) === +date ? '' : undefined}
                        tabIndex={+at === +date ? 0 : -1}
                        aria-disabled={!free(date) || undefined}
                        aria-label={words.full.format(date)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(date)}
                        onClick={() => take(date)}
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
      </div>
    )
  }
  return (
    <GlassPane ref={root} radius={26} lensRadius={12} {...glass} role="group" aria-label={label} className={`glass-calendar glass-dates ${className}`} data-wide={count === 2 ? '' : undefined} lensOn={on}>
      <div ref={room} className="glass-dates-months" data-two={two ? '' : undefined} onPointerLeave={() => setNear(null)}>
        {shown.map(month)}
      </div>
      <div className="glass-dates-foot">
        <p role="status">{!from ? 'Choose the first day' : !to ? `${words.brief.format(from)}, until when?` : `${words.brief.format(from)} – ${words.brief.format(to)}, ${nights(between(from, to))}`}</p>
        {from && (
          <button type="button" onClick={() => onChange({ from: null, to: null })}>
            Clear
          </button>
        )}
      </div>
    </GlassPane>
  )
}
