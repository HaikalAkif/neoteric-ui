'use client'

import { useMemo } from 'react'

import { GlassReel, type GlassReelProps, type GlassWheel } from './glass-reel'

export type GlassDateReelProps = Omit<GlassReelProps, 'wheels' | 'onChange'> & {
  value: Date
  onChange: (value: Date) => void
  /** `date` by default. */
  mode?: 'date' | 'time' | 'both'
  min?: Date
  max?: Date
  /** Minutes between two rows. 1 by default. */
  minuteStep?: number
  /** Such as `ms-MY`: it sets the names, the order and the clock. The visitor's own by default. */
  locale?: string
  /** A clock of 12 hours, or of 24. The locale's own by default. */
  hour12?: boolean
}

type Part = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'dayPeriod'

const two = (n: number) => String(n).padStart(2, '0')
const row = (n: number, label = String(n), name?: string) => ({ value: String(n), label, name })
const from = (start: number, end: number) => Array.from({ length: Math.max(0, end - start) + 1 }, (_, i) => start + i)

/** A date, a time or both, turned in on wheels. */
export function GlassDateReel({ value, onChange, mode = 'date', min, max, minuteStep = 1, locale, hour12, className = '', ...rest }: GlassDateReelProps) {
  const words = useMemo(() => {
    const clock = { hour: 'numeric', minute: '2-digit', hour12 } as const
    const parts = new Intl.DateTimeFormat(locale, { ...(mode !== 'time' && { year: 'numeric', month: 'short', day: 'numeric' }), ...(mode !== 'date' && clock) })
    const month = (style: 'short' | 'long') => {
      const format = new Intl.DateTimeFormat(locale, { month: style })
      return from(0, 11).map((m) => format.format(new Date(2024, m, 1, 12)))
    }
    const half = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true })
    return {
      order: parts.formatToParts(new Date(2024, 0, 1, 12)).map((p) => p.type).filter((type): type is Part => ['year', 'month', 'day', 'hour', 'minute', 'dayPeriod'].includes(type)),
      short: month('short'),
      long: month('long'),
      halves: [9, 21].map((h) => half.formatToParts(new Date(2024, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM')),
    }
  }, [locale, mode, hour12])

  const [year, month, day, hour, minute] = [value.getFullYear(), value.getMonth(), value.getDate(), value.getHours(), value.getMinutes()]
  const halves = words.order.includes('dayPeriod')
  const turn = (change: { year?: number; month?: number; day?: number; hour?: number; minute?: number }) => {
    const to = { year, month, day, hour, minute, ...change }
    // 31 January turned to February is its last day.
    const last = new Date(to.year, to.month + 1, 0).getDate()
    let next = new Date(to.year, to.month, Math.min(to.day, last), to.hour, to.minute)
    if (min && next < min) next = new Date(min)
    if (max && next > max) next = new Date(max)
    onChange(next)
  }
  const now = new Date().getFullYear()
  const wheels: Record<Part, () => GlassWheel> = {
    year: () => ({
      label: 'Year',
      options: from(Math.min(year, min?.getFullYear() ?? now - 100), Math.max(year, max?.getFullYear() ?? now + 20)).map((y) => row(y)),
      value: String(year),
      onChange: (v) => turn({ year: Number(v) }),
    }),
    month: () => ({ label: 'Month', options: words.short.map((name, m) => row(m, name, words.long[m])), value: String(month), onChange: (v) => turn({ month: Number(v) }), loop: true }),
    day: () => ({ label: 'Day', options: from(1, new Date(year, month + 1, 0).getDate()).map((d) => row(d)), value: String(day), onChange: (v) => turn({ day: Number(v) }), loop: true }),
    hour: () =>
      halves
        ? { label: 'Hour', options: from(0, 11).map((h) => row(h, String(h || 12))), value: String(hour % 12), onChange: (v) => turn({ hour: Number(v) + (hour < 12 ? 0 : 12) }), loop: true }
        : { label: 'Hour', options: from(0, 23).map((h) => row(h, two(h))), value: String(hour), onChange: (v) => turn({ hour: Number(v) }), loop: true },
    minute: () => ({
      label: 'Minute',
      options: from(0, Math.ceil(60 / minuteStep) - 1).map((i) => row(i * minuteStep, two(i * minuteStep))),
      value: String(Math.floor(minute / minuteStep) * minuteStep),
      onChange: (v) => turn({ minute: Number(v) }),
      loop: true,
    }),
    dayPeriod: () => ({ label: 'Half of the day', options: words.halves.map((name, i) => row(i, name)), value: hour < 12 ? '0' : '1', onChange: (v) => turn({ hour: (hour % 12) + Number(v) * 12 }) }),
  }
  return <GlassReel {...rest} className={`glass-date-reel ${className}`} wheels={words.order.map((part) => wheels[part]())} />
}
