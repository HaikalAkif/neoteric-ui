'use client'

import { useMemo, type CSSProperties } from 'react'

import { GlassRange, type GlassRangeProps } from './glass-range'

export type GlassHistogramProps = Omit<GlassRangeProps, 'min' | 'max'> & {
  /** Every value there is, such as all the prices. */
  values: number[]
  min?: number
  max?: number
  bars?: number
  /** What is counted: `(n) => n + ' rooms'`. */
  count?: (n: number) => string
}

/** A range over what there is to find in it. The bars inside light up, and those outside step back. For use inside a pane. */
export function GlassHistogram({ values, min: least, max: most, bars = 24, count = (n) => `${n} found`, className = '', value, ...range }: GlassHistogramProps) {
  const min = least ?? Math.min(...values)
  const max = most ?? Math.max(...values)
  const heights = useMemo(() => {
    const all = Array<number>(bars).fill(0)
    for (const v of values) if (v >= min && v <= max) all[Math.min(bars - 1, Math.floor(((v - min) / (max - min || 1)) * bars))]++
    const top = Math.max(1, ...all)
    return all.map((n) => n / top)
  }, [values, min, max, bars])
  const inside = values.filter((v) => v >= value[0] && v <= value[1]).length
  const at = (i: number) => min + ((i + 0.5) / bars) * (max - min)
  return (
    <div className={`glass-histogram ${className}`}>
      <div className="glass-histogram-bars" aria-hidden="true">
        {heights.map((h, i) => (
          <i key={i} data-in={at(i) >= value[0] && at(i) <= value[1] ? '' : undefined} style={{ '--h': h } as CSSProperties} />
        ))}
      </div>
      <GlassRange {...range} {...{ min, max, value }} />
      <small role="status">{count(inside)}</small>
    </div>
  )
}
