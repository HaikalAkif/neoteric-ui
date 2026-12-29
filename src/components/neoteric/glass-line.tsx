'use client'

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { colorOf, useQuiet, useWidth } from './use-chart'

export type GlassLineSeries = { id: string; label: string; /** One for each place along the bottom. Null leaves a gap. */ values: (number | null)[]; /** Any CSS colour. */ color?: string }
export type GlassLineProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** The places along the bottom, such as months. */
  points: string[]
  /** Up to six. */
  series: GlassLineSeries[]
  /** A value as it is shown. */
  format?: (value: number) => string
  /** Height of the lines alone, CSS px. */
  height?: number
  /** Starts at nought. Turn it off for values that lie close together. */
  zero?: boolean
}

const TOP = 10
const FOOT = 28

/** Round numbers from the lowest to the highest, about four steps apart. */
function scale(low: number, high: number) {
  if (low === high) high = low + (Math.abs(low) || 1)
  const rough = (high - low) / 4
  const ten = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find((n) => n * ten >= rough * 0.9)! * ten
  const out: number[] = []
  for (let i = Math.floor(low / step + 1e-9); i <= Math.ceil(high / step - 1e-9); i++) out.push(Number((i * step).toPrecision(12)))
  return out
}

/** How something changed. The lens stands on the place that is looked at. */
export function GlassLine({ label, points, series: given, format = (v) => v.toLocaleString(), height = 200, zero = true, className = '', ...glass }: GlassLineProps) {
  const quiet = useQuiet(glass.appearance)
  const plot = useRef<HTMLDivElement>(null)
  const width = useWidth(plot)
  const [looked, setAt] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const [column, setColumn] = useState<HTMLElement | null>(null)
  const series = given.slice(0, 6).map((s, i) => ({ ...s, color: colorOf(i, s.color) }))
  const last = points.length - 1
  // There may be fewer points than a moment ago.
  const at = looked === null || last < 0 ? null : Math.min(last, Math.max(0, looked))

  const ticks = useMemo(() => {
    const all = given.flatMap((s) => s.values).filter((v): v is number => v !== null && Number.isFinite(v))
    if (!all.length) return [0, 1]
    return scale(Math.min(...all, ...(zero ? [0] : [])), Math.max(...all, ...(zero ? [0] : [])))
  }, [given, zero])
  const names = ticks.map(format)
  // Room for the longest number, and for the names of the lines where there is some to spare.
  const left = Math.max(...names.map((n) => n.length)) * 7.6 + 12
  const named = series.length > 1 && series.length <= 4 && width > 460
  const right = named ? 92 : 14
  const wide = Math.max(0, width - left - right)
  const x = (i: number) => left + (last ? (i / last) * wide : wide / 2)
  const y = (v: number) => TOP + (1 - (v - ticks[0]) / (ticks.at(-1)! - ticks[0])) * height
  const every = Math.max(1, Math.ceil((points.length * (Math.max(...points.map((p) => p.length)) * 7.6 + 14)) / Math.max(1, wide)))

  const path = (values: (number | null)[]) => {
    let pen = false
    return points
      .map((_, i) => {
        const v = values[i]
        if (v == null) {
          pen = false
          return ''
        }
        const to = `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
        pen = true
        return to
      })
      .join('')
  }
  const ends = useMemo(() => {
    if (!named) return []
    const all = series.map((s) => ({ s, y: y([...s.values].reverse().find((v) => v != null) ?? 0) })).sort((a, b) => a.y - b.y)
    // Names that would touch move apart, first down and then back up from the bottom.
    all.forEach((e, i) => i && (e.y = Math.max(e.y, all[i - 1].y + 20)))
    for (let i = all.length - 1; i >= 0; i--) all[i].y = Math.min(all[i].y, i === all.length - 1 ? TOP + height : all[i + 1].y - 20)
    return all
  }, [named, given, width, height, ticks])

  useLayoutEffect(schedule, [at, width])
  const look = (e: PointerEvent) => {
    const box = plot.current!.getBoundingClientRect()
    setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - box.x - left) / wide) * last || 0))))
  }
  const said = (i: number) => `${points[i]}: ${series.map((s) => `${s.label} ${s.values[i] == null ? 'nothing' : format(s.values[i])}`).join(', ')}`
  const tipLeft = at !== null && x(at) > left + wide / 2
  return (
    <GlassPane radius={26} lensRadius={12} optics={quiet} {...glass} role="group" aria-label={label} className={`glass-chart glass-line ${className}`} lensOn={at === null || table ? null : column}>
      <header>
        <h3>{label}</h3>
        <button type="button" className="glass-icon-button" aria-label="Show as a table" aria-pressed={table} onClick={() => setTable(!table)}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={table ? 'M3 14.5 7.5 9l3.500 3 6-7' : 'M3.500 4.5h13v11h-13zM3.500 8.2h13M3.500 11.9h13M8.500 8.2v7.300'} />
          </svg>
        </button>
      </header>
      {series.length > 1 && !table && (
        <ul role="list" className="glass-line-names">
          {series.map((s) => (
            <li key={s.id}>
              <i style={{ background: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div ref={plot} className="glass-line-plot" hidden={table} style={{ height: TOP + height + FOOT }} onPointerMove={look} onPointerDown={look} onPointerLeave={() => setAt(null)} onPointerCancel={() => setAt(null)}>
        {width > 0 && (
          <>
            <svg width={width} height={TOP + height + FOOT} aria-hidden="true">
              {ticks.map((t, i) => (
                <g key={t}>
                  <line x1={left} x2={left + wide} y1={y(t)} y2={y(t)} />
                  <text x={left - 10} y={y(t) + 4} textAnchor="end">
                    {names[i]}
                  </text>
                </g>
              ))}
              {points.map((p, i) => (last - i) % every === 0 && (
                <text key={i} x={x(i)} y={TOP + height + 21} textAnchor={i === last && !named && last ? 'end' : 'middle'} dx={i === last && !named && last ? 12 : 0}>
                  {p}
                </text>
              ))}
              {series.map((s) => (
                <path key={s.id} d={path(s.values)} stroke={s.color} />
              ))}
              {/* A value with a gap on both sides has no line, so it is a dot. */}
              {series.map((s) => s.values.map((v, i) => v != null && s.values[i - 1] == null && s.values[i + 1] == null && <circle key={`${s.id}${i}`} cx={x(i)} cy={y(v)} r="4" fill={s.color} />))}
            </svg>
            {ends.map(({ s, y: top }) => (
              <span key={s.id} className="glass-line-end" style={{ top, left: left + wide + 10 }} aria-hidden="true">
                {s.label}
              </span>
            ))}
            {at !== null && (
              <>
                <div ref={setColumn} className="glass-line-at" data-lens-on="" style={{ left: x(at) - 14, top: TOP - 6, height: height + 12 }} />
                {series.map((s) => s.values[at] != null && <i key={s.id} className="glass-line-dot" style={{ left: x(at), top: y(s.values[at]), background: s.color }} />)}
                <div className="glass-line-tip" data-left={tipLeft ? '' : undefined} style={{ left: x(at), '--room': `${(tipLeft ? x(at) : width - x(at)) - 24}px` } as CSSProperties} aria-hidden="true">
                  <span>{points[at]}</span>
                  {series.map((s) => (
                    <p key={s.id}>
                      <i style={{ background: s.color }} />
                      <b>{s.values[at] == null ? '–' : format(s.values[at])}</b>
                      <span>{s.label}</span>
                    </p>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {/* Arrow keys and screen readers go through the places with this one. */}
        <input type="range" className="glass-unseen" aria-label={label} min={0} max={Math.max(0, last)} value={at ?? last} aria-valuetext={points.length ? said(at ?? last) : undefined} onChange={(e) => setAt(Number(e.target.value))} onFocus={(e) => e.target.matches(':focus-visible') && setAt(at ?? last)} onBlur={() => setAt(null)} />
      </div>
      {table && (
        <div className="glass-chart-table" tabIndex={0} role="region" aria-label={label}>
          <table>
            <thead>
              <tr>
                <td />
                {series.map((s) => (
                  <th key={s.id} scope="col">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points.map((p, i) => (
                <tr key={i}>
                  <th scope="row">{p}</th>
                  {series.map((s) => (
                    <td key={s.id}>{s.values[i] == null ? '–' : format(s.values[i])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GlassPane>
  )
}
