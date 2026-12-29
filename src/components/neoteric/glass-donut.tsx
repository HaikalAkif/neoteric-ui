'use client'

import { useState, type CSSProperties } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { colorOf, useQuiet } from './use-chart'

export type GlassDonutPart = { id: string; label: string; value: number; /** Any CSS colour. */ color?: string }
export type GlassDonutProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  parts: GlassDonutPart[]
  /** A value as it is shown. */
  format?: (value: number) => string
  /** Under the sum in the middle. */
  total?: string
  /** What the smallest ones are called together when there are more than six. */
  other?: string
}

const R = 82
const LINE = 24

/** What a whole is made of. The lens rests on the part that is looked at. */
export function GlassDonut({ label, parts, format = (v) => v.toLocaleString(), total = 'In all', other = 'Other', className = '', ...glass }: GlassDonutProps) {
  const quiet = useQuiet(glass.appearance)
  const [near, setNear] = useState<string | null>(null)
  const [held, setHeld] = useState<string | null>(null)
  const rows = fold(parts, other)
  const sum = rows.reduce((all, p) => all + p.value, 0)
  const on = rows.find((p) => p.id === (near ?? held))
  const [element, setElement] = useState<HTMLElement | null>(null)
  const share = (v: number) => (sum ? v / sum : 0)
  const percents = whole(rows.map((p) => share(p.value) * 100))
  const percent = (i: number) => (rows[i].value && share(rows[i].value) < 0.01 ? '<1%' : `${percents[i]}%`)
  let start = 0
  return (
    <GlassPane radius={26} lensRadius={11} optics={quiet} {...glass} role="group" aria-label={label} className={`glass-chart glass-donut ${className}`} lensOn={on ? element : null}>
      <h3>{label}</h3>
      <div className="glass-donut-ring">
        <svg viewBox="0 0 200 200" aria-hidden="true" onPointerLeave={() => setNear(null)}>
          {sum === 0 && <circle className="glass-donut-none" cx="100" cy="100" r={R} strokeWidth={LINE} />}
          {rows.map((p) => {
            const from = start
            start += share(p.value)
            if (!p.value) return null
            // Two pixels of glass between the parts.
            const gap = share(p.value) === 1 ? 0 : 1
            const a = from * 2 * Math.PI + gap / R
            const b = Math.max(a + 0.004, start * 2 * Math.PI - gap / R)
            return <path key={p.id} d={share(p.value) === 1 ? ring : arc(a, b)} stroke={p.color} strokeWidth={LINE} data-off={on && on !== p ? '' : undefined} onPointerEnter={() => setNear(p.id)} onClick={() => setHeld(held === p.id ? null : p.id)} />
          })}
        </svg>
        <div aria-hidden="true">
          <strong>{format(on ? on.value : sum)}</strong>
          <span>{on ? on.label : total}</span>
        </div>
      </div>
      <ul role="list">
        {rows.map((p, i) => (
          <li key={p.id}>
            <button type="button" ref={on === p ? setElement : undefined} data-lens-on={on === p ? '' : undefined} aria-pressed={held === p.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(p.id)} onPointerLeave={() => setNear(null)} onClick={() => setHeld(held === p.id ? null : p.id)}>
              <i style={{ background: p.color } as CSSProperties} />
              <span>{p.label}</span>
              <b>{format(p.value)}</b>
              <small>{percent(i)}</small>
            </button>
          </li>
        ))}
      </ul>
    </GlassPane>
  )
}

/** A colour belongs to its part and stays when the numbers change. Past six, the smallest go together. */
function fold(parts: GlassDonutPart[], other: string) {
  const all = parts.map((p) => ({ ...p, value: Math.max(0, p.value) }))
  const small = all.length > 6 ? new Set([...all].sort((a, b) => b.value - a.value).slice(5)) : new Set()
  const rows = all.filter((p) => !small.has(p)).map((p, i) => ({ ...p, color: colorOf(i, p.color) }))
  if (small.size) rows.push({ id: '\0other', label: other, value: all.reduce((sum, p) => sum + (small.has(p) ? p.value : 0), 0), color: colorOf(6) })
  return rows
}

/** Whole numbers that still add up to 100: what rounding down leaves over goes to those that lost the most. */
function whole(shares: number[]) {
  const down = shares.map(Math.floor)
  const left = Math.round(shares.reduce((a, b) => a + b, 0)) - down.reduce((a, b) => a + b, 0)
  const order = shares.map((s, i) => [s - down[i], i]).sort((a, b) => b[0] - a[0])
  for (const [, i] of order.slice(0, Math.max(0, left))) down[i]++
  return down
}

const point = (a: number) => `${(100 + R * Math.sin(a)).toFixed(3)} ${(100 - R * Math.cos(a)).toFixed(3)}`
const arc = (a: number, b: number) => `M${point(a)}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${point(b)}`
const ring = `M${point(0)}A${R} ${R} 0 1 1 ${point(Math.PI)}A${R} ${R} 0 1 1 ${point(0)}`
