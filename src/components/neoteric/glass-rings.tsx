'use client'

import { useState, type CSSProperties } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { Roll } from './roll'
import { colorOf, useQuiet } from './use-chart'

export type GlassRing = { id: string; label: string; value: number; goal: number; /** Any CSS colour. */ color?: string }
export type GlassRingsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** Up to four, the outermost first. */
  rings: GlassRing[]
  /** A value and its goal in words. */
  format?: (value: number, goal: number) => string
}

const SIZE = 200
const THICK = 18
const GAP = 5

/** Goals as rings that close. One that is passed goes on over its own start. */
export function GlassRings({ label, rings: given, format = (v, goal) => `${v.toLocaleString()} of ${goal.toLocaleString()}`, className = '', ...glass }: GlassRingsProps) {
  const quiet = useQuiet(glass.appearance)
  const [at, setAt] = useState<string | null>(null)
  const rings = given.slice(0, 4).map((r, i) => ({ ...r, color: colorOf(i, r.color), share: r.goal ? r.value / r.goal : 0, r: SIZE / 2 - THICK / 2 - 1 - i * (THICK + GAP) }))
  const seen = rings.find((r) => r.id === at)
  const closed = rings.filter((r) => r.share >= 1).length
  const spot = (r: number, share: number) => {
    const turn = share * Math.PI * 2 - Math.PI / 2
    return [SIZE / 2 + Math.cos(turn) * r, SIZE / 2 + Math.sin(turn) * r] as const
  }
  return (
    <GlassPane radius={26} optics={quiet} {...glass} role="group" aria-label={label} className={`glass-chart glass-rings ${className}`}>
      <h3>{label}</h3>
      <div className="glass-rings-room">
        <div className="glass-rings-dial" onPointerLeave={() => setAt(null)}>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            {rings.map((r) => {
              const lap = r.share > 1 ? Math.min(1, r.share - 1) : 0
              const [x, y] = spot(r.r, lap)
              return (
                <g key={r.id} data-off={at && at !== r.id ? '' : undefined} style={{ '--ring': r.color } as CSSProperties} onPointerEnter={() => setAt(r.id)}>
                  <circle cx={SIZE / 2} cy={SIZE / 2} r={r.r} strokeWidth={THICK} />
                  <circle cx={SIZE / 2} cy={SIZE / 2} r={r.r} strokeWidth={THICK} data-value="" pathLength="100" style={{ strokeDashoffset: 100 - Math.min(1, r.share) * 100, opacity: r.share > 0 ? 1 : 0 }} />
                  {/* The end of a second lap lies on the ring with a little shade ahead of it. */}
                  {lap > 0 && (
                    <>
                      <circle cx={x} cy={y} r={THICK / 2} data-shade="" />
                      <circle cx={SIZE / 2} cy={SIZE / 2} r={r.r} strokeWidth={THICK} data-value="" data-lap="" pathLength="100" style={{ strokeDashoffset: 100 - lap * 100 }} />
                    </>
                  )}
                </g>
              )
            })}
          </svg>
          <div aria-hidden="true">
            <strong>
              <Roll>{seen ? `${Math.round(seen.share * 100)}%` : `${closed}/${rings.length}`}</Roll>
            </strong>
          </div>
        </div>
        <ul role="list">
          {rings.map((r) => (
            <li key={r.id} data-off={at && at !== r.id ? '' : undefined} onPointerEnter={() => setAt(r.id)} onPointerLeave={() => setAt(null)}>
              <i style={{ background: r.color }} />
              <span>{r.label}</span>
              <b>{format(r.value, r.goal)}</b>
              <span className="glass-unseen">, {Math.round(r.share * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </GlassPane>
  )
}
