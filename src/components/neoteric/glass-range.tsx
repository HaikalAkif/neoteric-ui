'use client'

import { useRef, type CSSProperties, type PointerEvent } from 'react'

import { useElastic } from './use-elastic'

export type GlassRangeProps = {
  label: string
  /** The lower and the upper end. */
  value: [number, number]
  onChange: (value: [number, number]) => void
  min?: number
  max?: number
  step?: number
  /** The least there must be between the two. */
  gap?: number
  /** A value as it is shown and read aloud. */
  format?: (value: number) => string
  /** Name the two ends for screen readers. */
  names?: [string, string]
  className?: string
  disabled?: boolean
}

/** From one value to another on a line, for use inside a pane. */
export function GlassRange({ label, value: [low, high], onChange, min = 0, max = 100, step = 1, gap = 0, format = String, names = ['From', 'To'], className = '', disabled }: GlassRangeProps) {
  const elastic = useElastic()
  const part = (v: number) => (v - min) / (max - min || 1)
  const set = (end: 0 | 1, to: number) => onChange(end ? [low, Math.max(to, low + gap)] : [Math.min(to, high - gap), high])
  /** The end that a press on the line has taken along. */
  const held = useRef<0 | 1 | null>(null)
  const valueAt = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const share = Math.min(1, Math.max(0, (e.clientX - box.x - 10) / (box.width - 20)))
    return min + Math.round((share * (max - min)) / step) * step
  }
  // A press on the line moves the nearer end, and it stays in the hand. The ends themselves are the browser's own.
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || disabled || e.button !== 0) return
    const to = valueAt(e)
    const end = Math.abs(to - low) < Math.abs(to - high) || (low === high && to < low) ? 0 : 1
    held.current = end
    e.currentTarget.setPointerCapture(e.pointerId)
    set(end, to)
    e.preventDefault()
    e.currentTarget.querySelectorAll('input')[end].focus()
  }
  return (
    <div role="group" aria-label={label} className={`glass-span ${className}`} style={{ '--low': part(low), '--high': part(high) } as CSSProperties} {...elastic}>
      <span>{label}</span>
      <output>
        {format(low)} – {format(high)}
      </output>
      <div onPointerDown={onPointerDown} onPointerMove={(e) => held.current !== null && set(held.current, valueAt(e))} onLostPointerCapture={() => (held.current = null)}>
        {([low, high] as const).map((v, i) => (
          <input key={i} type="range" {...{ min, max, step, disabled }} value={v} aria-label={names[i]} aria-valuetext={format(v)} style={{ zIndex: i === 0 && part(low) > 0.5 ? 2 : 1 }} onChange={(e) => set(i as 0 | 1, Number(e.target.value))} />
        ))}
      </div>
    </div>
  )
}
