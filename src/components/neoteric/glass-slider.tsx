'use client'

import { useId, type CSSProperties } from 'react'

import { useElastic } from './use-elastic'

export type GlassSliderProps = { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; /** The value as it is shown and read aloud. */ format?: (value: number) => string; className?: string; disabled?: boolean }

/** A value on a line, for use inside a pane. Pulled past its end, the line stretches and springs back. */
export function GlassSlider({ label, value, onChange, min = 0, max = 100, step = 1, format = String, className = '', disabled }: GlassSliderProps) {
  const elastic = useElastic()
  const id = useId()
  return (
    // Without `htmlFor` the label would belong to the output, which comes first.
    <label htmlFor={id} className={`glass-range ${className}`} {...elastic}>
      <span>{label}</span>
      <output>{format(value)}</output>
      <input id={id} type="range" aria-label={label} {...{ min, max, step, value, disabled }} aria-valuetext={format(value)} style={{ '--at': (value - min) / (max - min || 1) } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}
