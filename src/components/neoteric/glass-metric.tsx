'use client'

import { useId } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { Roll } from './roll'
import { useQuiet } from './use-chart'

export type GlassMetricProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: number
  /** The value as it is shown. */
  format?: (value: number) => string
  /** The change as a share: 0.12 is 12% more. */
  change?: number
  /** Whether less is better, as with a waiting time. */
  lessIsBetter?: boolean
  /** Since when, such as “than last week”. */
  since?: string
  /** The way it went, oldest first, drawn as a small line. */
  trend?: number[]
}

const [W, H] = [240, 44]

/** One number that matters. Its digits roll when it changes, and a small line says how it got there. */
export function GlassMetric({ label, value, format = (v) => v.toLocaleString(), change, lessIsBetter, since, trend, className = '', ...glass }: GlassMetricProps) {
  const id = useId()
  const quiet = useQuiet(glass.appearance)
  const [low, high] = trend?.length ? [Math.min(...trend), Math.max(...trend)] : [0, 1]
  const spots = (trend ?? []).map((v, i, all) => [(i / Math.max(1, all.length - 1)) * W, H - 5 - ((v - low) / (high - low || 1)) * (H - 10)] as const)
  const line = spots.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const good = change === undefined || change === 0 ? undefined : change > 0 !== !!lessIsBetter
  return (
    <GlassPane radius={24} optics={quiet} {...glass} role="group" aria-labelledby={id} className={`glass-metric ${className}`}>
      <span id={id}>{label}</span>
      <strong>
        <Roll>{format(value)}</Roll>
      </strong>
      {change !== undefined && (
        <p data-good={good === undefined ? undefined : String(good)}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.250" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={change > 0 ? 'M8 13V3M4 7l4-4 4 4' : change < 0 ? 'M8 3v10M4 9l4 4 4-4' : 'M3 8h10'} />
          </svg>
          <b>
            <span className="glass-unseen">{change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change'} </span>
            {Math.abs(change * 100).toLocaleString(undefined, { maximumFractionDigits: 1 })}%
          </b>
          {since}
        </p>
      )}
      {spots.length > 1 && (
        <svg className="glass-metric-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={`${line}L${W} ${H}L0 ${H}Z`} data-area="" />
          <path d={line} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </GlassPane>
  )
}
