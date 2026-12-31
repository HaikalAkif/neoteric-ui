'use client'

import { useId, type CSSProperties } from 'react'

import { useElastic } from './use-elastic'

export type GlassSliderProps = { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; /** The value as it is shown and read aloud. */ format?: (value: number) => string; className?: string; disabled?: boolean; /** Dots and values under the line: `true` for one at every step, or a list of values. */ marks?: boolean | number[] }

/** The steps from `min` to `max`, without the crumbs that adding decimals leaves. */
const steps = (min: number, max: number, step: number) => Array.from({ length: Math.floor((max - min) / step + 1e-9) + 1 }, (_, i) => Number((min + i * step).toFixed(10)))

/** A value on a line, for use inside a pane. Pulled past its end, the line stretches and springs back. */
export function GlassSlider({ label, value, onChange, min = 0, max = 100, step = 1, format = String, className = '', disabled, marks }: GlassSliderProps) {
  const elastic = useElastic()
  const id = useId()
  const at = (v: number) => (v - min) / (max - min || 1)
  const shown = marks === true ? steps(min, max, step) : marks || []
  return (
    // Without `htmlFor` the label would belong to the output, which comes first.
    <label htmlFor={id} className={`glass-range ${className}`} {...elastic}>
      <span>{label}</span>
      <output>{format(value)}</output>
      <input id={id} type="range" aria-label={label} {...{ min, max, step, value, disabled }} aria-valuetext={format(value)} style={{ '--at': at(value) } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
      {shown.length > 0 && (
        // The input says all of this to a screen reader already. Pressing a mark is a shortcut for the hand.
        <span className="glass-range-marks" aria-hidden="true">
          {shown.map((mark) => (
            <span key={mark} data-on={mark === value || undefined} data-end={mark === min ? 'start' : mark === max ? 'end' : undefined} style={{ '--at': at(mark) } as CSSProperties} onClick={() => disabled || onChange(mark)}>
              {format(mark)}
            </span>
          ))}
        </span>
      )}
    </label>
  )
}
