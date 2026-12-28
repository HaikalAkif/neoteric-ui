'use client'

import { useId, type CSSProperties } from 'react'

export type GlassProgressProps = { label: string; /** Leave it out, or null, while nobody knows how long it takes. */ value?: number | null; max?: number; /** The value as it is shown and read aloud. A percentage by default. */ format?: (value: number, max: number) => string; shape?: 'bar' | 'ring'; className?: string }

/** How far something has come, for use inside a pane. */
export function GlassProgress({ label, value = null, max = 100, format = (v, m) => `${Math.round((v / m) * 100)}%`, shape = 'bar', className = '' }: GlassProgressProps) {
  const id = useId()
  const part = value === null ? 0 : Math.min(1, Math.max(0, value / max))
  const said = value === null ? '' : format(value, max)
  return (
    <div className={`glass-progress ${className}`} data-shape={shape} data-busy={value === null ? '' : undefined} data-none={value !== null && part === 0 ? '' : undefined} role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value ?? undefined} aria-valuetext={said || undefined} style={{ '--part': part } as CSSProperties}>
      <span id={id}>{label}</span>
      <span className="glass-progress-value">{said}</span>
      {shape === 'ring' ? (
        <svg viewBox="0 0 72 72" aria-hidden="true">
          <circle cx="36" cy="36" r="32" />
          <circle cx="36" cy="36" r="32" pathLength="100" />
        </svg>
      ) : (
        <span className="glass-progress-line" />
      )}
    </div>
  )
}
