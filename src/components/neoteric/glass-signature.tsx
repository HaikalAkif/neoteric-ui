'use client'

import { useId, useRef, useState, type PointerEvent } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSignatureProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** Gets the signature as the text of an SVG picture, or null when it is empty. */
  onChange?: (svg: string | null) => void
  hint?: string
}

const W = 480
const H = 190
type Dot = { x: number; y: number; r: number; t: number }

/** The ink of one stroke: an outline that is wide where the hand was slow and thin where it was fast. */
function ink(dots: Dot[]) {
  if (dots.length < 3) {
    const { x, y } = dots[0]
    return `M${x - 2.200} ${y}a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0-4.400 0Z`
  }
  const left: [number, number][] = []
  const right: [number, number][] = []
  dots.forEach((d, i) => {
    const [a, b] = [dots[Math.max(0, i - 1)], dots[Math.min(dots.length - 1, i + 1)]]
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const [nx, ny] = [-(b.y - a.y) / long, (b.x - a.x) / long]
    const r = i === 0 || i === dots.length - 1 ? d.r * 0.3 : d.r
    left.push([d.x + nx * r, d.y + ny * r])
    right.push([d.x - nx * r, d.y - ny * r])
  })
  const all = [...left, ...right.reverse()]
  const mid = (i: number) => {
    const [a, b] = [all[i % all.length], all[(i + 1) % all.length]]
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  }
  return `M${mid(0)}${all.map((_, i) => `Q${all[(i + 1) % all.length].map((v) => v.toFixed(1)).join(' ')} ${mid(i + 1)}`).join('')}Z`
}

/** A place to sign with a finger, a pen or a mouse. Whoever cannot draw can write their name instead. */
export function GlassSignature({ label, onChange, hint = 'Sign here', className = '', ...glass }: GlassSignatureProps) {
  const id = useId()
  const board = useRef<SVGSVGElement>(null)
  const [strokes, setStrokes] = useState<string[]>([])
  const [live, setLive] = useState('')
  const [typed, setTyped] = useState<string | null>(null)
  const pen = useRef<{ id: number; dots: Dot[] } | null>(null)
  const open = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${inner}</svg>`
  const keep = (next: string[]) => {
    setStrokes(next)
    onChange?.(next.length ? open(`<path d="${next.join('')}"/>`) : null)
  }
  const write = (text: string) => {
    setTyped(text)
    const safe = text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
    onChange?.(text.trim() ? open(`<text x="${W / 2}" y="${H / 2 + 16}" text-anchor="middle" font-size="52" font-family="cursive">${safe}</text>`) : null)
  }
  const spot = (e: { clientX: number; clientY: number }) => {
    const box = board.current!.getBoundingClientRect()
    return { x: ((e.clientX - box.x) / box.width) * W, y: ((e.clientY - box.y) / box.height) * H }
  }
  const onPointerMove = (e: PointerEvent) => {
    const p = pen.current
    if (p?.id !== e.pointerId) return
    const all = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const one of all.length ? all : [e.nativeEvent]) {
      const { x, y } = spot(one)
      const last = p.dots.at(-1)!
      const far = Math.hypot(x - last.x, y - last.y)
      if (far < 2) continue
      const speed = far / Math.max(1, one.timeStamp - last.t)
      const wanted = 0.9 + 2.300 / (1 + speed * 1.700)
      p.dots.push({ x, y, r: last.r + (wanted - last.r) * 0.35, t: one.timeStamp })
    }
    setLive(ink(p.dots))
  }
  const end = (e: PointerEvent) => {
    const p = pen.current
    if (p?.id !== e.pointerId) return
    pen.current = null
    setLive('')
    keep([...strokes, ink(p.dots)])
  }
  const some = strokes.length > 0 || !!live
  const small = (text: string, act: () => void, off = false) => (
    <button type="button" aria-disabled={off || undefined} onClick={() => off || act()}>
      {text}
    </button>
  )
  return (
    <GlassPane radius={24} {...glass} role="group" aria-labelledby={id} className={`glass-signature ${className}`}>
      <div className="glass-signature-top">
        <span id={id}>{label}</span>
        {typed === null && small('Undo', () => keep(strokes.slice(0, -1)), !strokes.length)}
        {typed === null && small('Clear', () => keep([]), !strokes.length)}
        {small(typed === null ? 'Type it' : 'Draw it', () => {
          setTyped(typed === null ? '' : null)
          keep([])
        })}
      </div>
      {typed === null ? (
        <svg
          ref={board}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={some ? 'Signed' : 'Empty. Use Type it to sign with the keyboard'}
          onPointerDown={(e) => {
            if (e.button !== 0 || pen.current) return
            e.currentTarget.setPointerCapture(e.pointerId)
            pen.current = { id: e.pointerId, dots: [{ ...spot(e), r: 2.200, t: e.timeStamp }] }
            setLive(ink(pen.current.dots))
          }}
          onPointerMove={onPointerMove}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <path className="glass-signature-line" d={`M28 ${H - 44}H${W - 28}`} />
          {!some && (
            <text x="28" y={H - 18}>
              {hint}
            </text>
          )}
          <path d={strokes.join('') + live} fill="currentColor" />
        </svg>
      ) : (
        <input autoFocus value={typed} aria-label="Your name" placeholder="Your name" autoComplete="name" onChange={(e) => write(e.target.value)} />
      )}
    </GlassPane>
  )
}
