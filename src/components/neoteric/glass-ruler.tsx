'use client'

import { useRef, useState } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useGlide } from './use-glide'

export type GlassRulerProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** A long line and a number at every so many steps. */
  major?: number
  /** The value as it is shown and read aloud. */
  format?: (value: number) => string
  /** The numbers on the tape. */
  mark?: (value: number) => string
  disabled?: boolean
}

const GAP = 11

/** A tape of lines to pull along under a lens. Throw it and it runs on, then lands on a line. */
export function GlassRuler({ label, value, onChange, min = 0, max = 100, step = 1, major = 10, format = String, mark = String, disabled, className = '', ...glass }: GlassRulerProps) {
  const tape = useRef<HTMLDivElement>(null)
  const [needle, setNeedle] = useState<HTMLElement | null>(null)
  const places = Math.max(...[min, step].map((n) => (String(n).split('.')[1] ?? '').length))
  // The last line that is not past the end. 0.3 / 0.1 is a little less than 3.
  const last = Math.floor((max - min) / step + 1e-6)
  const valueAt = (i: number) => Number((min + i * step).toFixed(places))
  const { handlers, onKeyDown } = useGlide({
    last,
    at: Math.round((value - min) / step),
    size: GAP,
    disabled,
    onStep: (i) => onChange(valueAt(i)),
    draw: (at) => void (tape.current!.style.transform = `translateX(${(-at * GAP).toFixed(2)}px)`),
  })
  const marks = Array.from({ length: Math.floor(last / major) + 1 }, (_, i) => i * major)
  return (
    <GlassPane radius={24} lensRadius={10} {...glass} className={`glass-ruler ${className}`} lensOn={needle}>
      <div className="glass-ruler-top">
        <span>{label}</span>
        <output>{format(value)}</output>
      </div>
      <div role="slider" tabIndex={disabled ? undefined : 0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)} aria-disabled={disabled || undefined} className="glass-ruler-window" onKeyDown={(e) => onKeyDown(e, major)} {...handlers}>
        <div ref={tape} className="glass-ruler-tape" style={{ width: last * GAP + 2 }} aria-hidden="true">
          {Array.from({ length: last + 1 }, (_, i) => (
            <i key={i} data-long={i % major === 0 ? '' : undefined} data-half={i % major && i % (major / 2) === 0 ? '' : undefined} style={{ left: i * GAP }} />
          ))}
          {marks.map((i) => (
            <b key={i} style={{ left: i * GAP + 1 }}>
              {mark(valueAt(i))}
            </b>
          ))}
        </div>
        <div ref={setNeedle} className="glass-ruler-needle" data-lens-on="" aria-hidden="true" />
      </div>
    </GlassPane>
  )
}
