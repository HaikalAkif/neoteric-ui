'use client'

import { useId, useLayoutEffect, useState, type CSSProperties } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useQuiet } from './use-chart'

export type GlassGaugeZone = { /** Where it ends. The last one goes to the end of the scale. */ to: number; label: string; tone?: 'good' | 'warning' | 'critical' }
export type GlassGaugeProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: number
  min?: number
  max?: number
  format?: (value: number) => string
  /** What the parts of the scale mean, from the lowest. */
  zones?: GlassGaugeZone[]
  /** Across, CSS px. */
  size?: number
}

const TURN = 240
const R = 84
const SIGNS = { good: 'm3.500 8.5 3 3 6-7', warning: 'M8 3v6m0 3.5v.010', critical: 'm4 4 8 8m0-8-8 8' }

/** Where a value stands on its scale. The lens is the end of the line. */
export function GlassGauge({ label, value, min = 0, max = 100, format = (v) => v.toLocaleString(), zones, size = 216, className = '', style, ...glass }: GlassGaugeProps) {
  const id = useId()
  const quiet = useQuiet(glass.appearance)
  const [tip, setTip] = useState<HTMLElement | null>(null)
  const part = (v: number) => (max > min ? Math.min(1, Math.max(0, (v - min) / (max - min))) : 0)
  const at = part(value)
  const zone = zones?.find((z, i) => value < z.to || i === zones.length - 1)
  const angle = (p: number) => ((p - 0.5) * TURN * Math.PI) / 180
  const point = (p: number, r: number) => `${(100 + r * Math.sin(angle(p))).toFixed(2)} ${(100 - r * Math.cos(angle(p))).toFixed(2)}`
  const arc = (a: number, b: number, r: number) => `M${point(a, r)}A${r} ${r} 0 ${(b - a) * TURN > 180 ? 1 : 0} 1 ${point(b, r)}`
  useLayoutEffect(() => follow(560), [at])
  return (
    <GlassPane radius={28} lensRadius={999} optics={quiet} {...glass} className={`glass-chart glass-gauge ${className}`} style={{ '--size': `${size}px`, ...style } as CSSProperties} lensOn={tip}>
      <div role="meter" aria-labelledby={id} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(min, value))} aria-valuetext={`${format(value)}${zone ? `, ${zone.label}` : ''}`} style={{ '--at': at } as CSSProperties}>
        <svg viewBox="0 0 200 168" aria-hidden="true">
          <path className="glass-gauge-track" d={arc(0, 1, R)} />
          <path className="glass-gauge-fill" d={arc(0, 1, R)} pathLength="100" />
          {zones?.map((z, i) => {
            const from = i ? part(zones[i - 1].to) : 0
            const to = i === zones.length - 1 ? 1 : part(z.to)
            return to > from && <path key={i} className="glass-gauge-zone" data-tone={z.tone} data-on={z === zone ? '' : undefined} d={arc(from + (i ? 0.006 : 0), to - (i === zones.length - 1 ? 0 : 0.006), 68)} />
          })}
        </svg>
        <span ref={setTip} className="glass-gauge-tip" data-lens-on="" />
        <div className="glass-gauge-value">
          <strong>{format(value)}</strong>
          {zone && (
            <span data-tone={zone.tone}>
              {zone.tone && (
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={SIGNS[zone.tone]} />
                </svg>
              )}
              {zone.label}
            </span>
          )}
        </div>
        <div className="glass-gauge-ends" aria-hidden="true">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      </div>
      <span id={id} className="glass-gauge-label">
        {label}
      </span>
    </GlassPane>
  )
}
