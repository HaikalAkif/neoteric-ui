'use client'

import { useContext, useId, type ReactNode } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'
import { colorOf, useQuiet } from './use-chart'

export type GlassUsagePart = { id: string; label: string; value: number; /** Any CSS colour. */ color?: string }
export type GlassUsageProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** How much there is in all. */
  limit: number
  /** How much is used. Leave it out when `parts` are given. */
  used?: number
  /** What it is used for. Up to six. */
  parts?: GlassUsagePart[]
  format?: (value: number) => string
  /** The share from which it says that little is left. */
  warnAt?: number
  /** What it says then, and when nothing is left. */
  warning?: string
  full?: string
  /** Under it, such as when it starts again. */
  detail?: ReactNode
  /** At its end, such as a button to get more. */
  action?: ReactNode
}

/** How much of a limit is used, and what for. */
export function GlassUsage({ label, limit, used, parts, format = (v) => v.toLocaleString(), warnAt = 0.8, warning = 'Almost full', full = 'Full', detail, action, className = '', style, ...glass }: GlassUsageProps) {
  const inside = useContext(InPane)
  const quiet = useQuiet(glass.appearance)
  const id = useId()
  const sum = used ?? parts?.reduce((all, p) => all + p.value, 0) ?? 0
  const share = limit > 0 ? sum / limit : 1
  const state = share >= 1 ? 'critical' : share >= warnAt ? 'warning' : undefined
  // Past the limit the whole line is what is used, so its parts still fit.
  const whole = Math.max(limit, sum) || 1
  const body = (
    <>
      <div className="glass-usage-top">
        <span id={id}>{label}</span>
        <span>
          <b>{format(sum)}</b> of {format(limit)}
        </span>
      </div>
      <div role="meter" aria-labelledby={id} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(sum, limit)} aria-valuetext={`${format(sum)} of ${format(limit)}${state ? `, ${state === 'critical' ? full : warning}` : ''}`} className="glass-usage-bar" data-tone={parts ? undefined : state}>
        {(parts ?? [{ id: 'all', value: sum, color: undefined }]).map((p, i) => p.value > 0 && <i key={p.id} style={{ width: `${(p.value / whole) * 100}%`, background: parts ? colorOf(i, p.color) : undefined }} />)}
      </div>
      {parts && (
        <ul role="list">
          {parts.map((p, i) => (
            <li key={p.id}>
              <i style={{ background: colorOf(i, p.color) }} />
              {p.label} <b>{format(p.value)}</b>
            </li>
          ))}
        </ul>
      )}
      {(state || detail || action) && (
        <div className="glass-usage-foot">
          <p>
            {state && (
              <strong data-tone={state}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                  <path d="M8 3v6m0 3.5v.010" />
                </svg>
                {state === 'critical' ? full : warning}
              </strong>
            )}
            {detail && <span>{detail}</span>}
          </p>
          {action}
        </div>
      )}
    </>
  )
  const names = `glass-chart glass-usage ${className}`
  if (inside)
    return (
      <div className={names} style={style}>
        {body}
      </div>
    )
  return (
    <GlassPane radius={24} optics={quiet} {...glass} className={names} style={style}>
      {body}
    </GlassPane>
  )
}
