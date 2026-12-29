'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { Roll } from './roll'
import { useQuiet, useWidth } from './use-chart'

export type GlassBarsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** One bar each. Values from nought up. */
  points: { id: string; label: string; value: number }[]
  /** A value as it is shown. */
  format?: (value: number) => string
  /** What the number at the top is while no bar is looked at. The sum by default. */
  sum?: { label: string; value: number }
  /** Height of the tallest bar, CSS px. */
  height?: number
  color?: string
}

/** One measure side by side. The lens stands on the bar that is looked at, and its number rolls to the top. */
export function GlassBars({ label, points, format = (v) => v.toLocaleString(), sum, height = 168, color = 'var(--glass-c1)', className = '', style, ...glass }: GlassBarsProps) {
  const quiet = useQuiet(glass.appearance)
  const plot = useRef<HTMLDivElement>(null)
  const width = useWidth(plot)
  const [looked, setAt] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const [column, setColumn] = useState<HTMLElement | null>(null)
  const last = points.length - 1
  // There may be fewer points than a moment ago.
  const at = looked === null || last < 0 ? null : Math.min(last, Math.max(0, looked))
  const top = Math.max(...points.map((p) => p.value), 0) || 1
  const all = sum ?? { label: 'In all', value: points.reduce((total, p) => total + p.value, 0) }
  const seen = at === null ? all : points[at]
  // Names that would touch are left out, counted from the last one.
  const every = Math.max(1, Math.ceil((points.length * (Math.max(...points.map((p) => p.label.length)) * 7.800 + 10)) / Math.max(1, width)))
  useLayoutEffect(() => follow(560), [points])
  const look = (e: PointerEvent) => {
    const box = plot.current!.getBoundingClientRect()
    setAt(Math.min(last, Math.max(0, Math.floor(((e.clientX - box.x) / box.width) * points.length))))
  }
  return (
    <GlassPane radius={26} lensRadius={12} optics={quiet} {...glass} role="group" aria-label={label} className={`glass-chart glass-bars ${className}`} style={{ '--bar': color, ...style } as CSSProperties} lensOn={at === null || table ? null : column}>
      <header>
        <div>
          <h3>{label}</h3>
          <p aria-hidden="true">
            <strong>
              <Roll>{format(seen.value)}</Roll>
            </strong>
            {seen.label}
          </p>
        </div>
        <button type="button" className="glass-icon-button" aria-label="Show as a table" aria-pressed={table} onClick={() => setTable(!table)}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={table ? 'M4 16V9M10 16V4M16 16v-5' : 'M3.500 4.500h13v11h-13zM3.500 8.200h13M3.500 11.900h13M8.500 8.200v7.300'} />
          </svg>
        </button>
      </header>
      <div ref={plot} className="glass-bars-plot" hidden={table} style={{ '--tall': `${height}px` } as CSSProperties} onPointerMove={look} onPointerDown={look} onPointerLeave={() => setAt(null)} onPointerCancel={() => setAt(null)}>
        {points.map((p, i) => (
          <div key={p.id} ref={i === at ? setColumn : undefined} data-lens-on={i === at ? '' : undefined} data-off={at !== null && i !== at ? '' : undefined} aria-hidden="true">
            <i style={{ height: Math.max(p.value > 0 ? 3 : 0, (p.value / top) * height) }} />
            <span>{(last - i) % every === 0 ? p.label : ''}</span>
          </div>
        ))}
        {/* Arrow keys and screen readers go through the bars with this one. */}
        <input type="range" className="glass-unseen" aria-label={label} min={0} max={Math.max(0, last)} value={at ?? last} aria-valuetext={points.length ? `${points[at ?? last].label}: ${format(points[at ?? last].value)}` : undefined} onChange={(e) => setAt(Number(e.target.value))} onFocus={(e) => e.target.matches(':focus-visible') && setAt(at ?? last)} onBlur={() => setAt(null)} />
      </div>
      {table && (
        <div className="glass-chart-table" tabIndex={0} role="region" aria-label={label}>
          <table>
            <tbody>
              {points.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.label}</th>
                  <td>{format(p.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GlassPane>
  )
}
