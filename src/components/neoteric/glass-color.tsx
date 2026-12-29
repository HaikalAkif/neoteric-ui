'use client'

import { useContext, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassColorProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** Such as `#e07a45`. */
  value: string
  onChange: (value: string) => void
  /** Colours to take with one press. */
  swatches?: string[]
}

type Hsv = { h: number; s: number; v: number }
const clamp = (x: number) => Math.min(1, Math.max(0, x))

/** `#rgb` or `#rrggbb`, with or without the `#`, as `#rrggbb`. */
function tidy(text: string) {
  const hex = text.trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join('')}`
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null
}
function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const v = Math.max(r, g, b)
  const c = v - Math.min(r, g, b)
  const h = !c ? 0 : v === r ? ((g - b) / c + 6) % 6 : v === g ? (b - r) / c + 2 : (r - g) / c + 4
  return { h: h * 60, s: v ? c / v : 0, v }
}
function toHex({ h, s, v }: Hsv) {
  const one = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${one(5)}${one(3)}${one(1)}`
}

type EyeDropper = new () => { open: () => Promise<{ sRGBHex: string }> }

/** A colour from an area, a line of hues, or its own code. */
export function GlassColor({ label, value, onChange, swatches, className = '', style, ...glass }: GlassColorProps) {
  const inside = useContext(InPane)
  const id = useId()
  const area = useRef<HTMLDivElement>(null)
  const hex = tidy(value) ?? '#000000'
  // Kept here, because grey has no hue and black has no strength to read back from the value.
  const [hsv, setHsv] = useState(() => toHsv(hex))
  const [typed, setTyped] = useState<string | null>(null)
  const [picks, setPicks] = useState(false)
  useEffect(() => setPicks('EyeDropper' in window), [])
  const own = toHex(hsv) === hex ? hsv : toHsv(hex)

  const set = (next: Hsv) => {
    setHsv(next)
    setTyped(null)
    const to = toHex(next)
    if (to !== hex) onChange(to)
  }
  const take = (text: string) => {
    const to = tidy(text)
    if (to) set(toHsv(to))
  }
  const from = (e: PointerEvent) => {
    const box = area.current!.getBoundingClientRect()
    set({ ...own, s: clamp((e.clientX - box.x) / box.width), v: 1 - clamp((e.clientY - box.y) / box.height) })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const by = e.shiftKey ? 0.1 : 0.01
    const to = { ArrowLeft: { s: own.s - by }, ArrowRight: { s: own.s + by }, ArrowUp: { v: own.v + by }, ArrowDown: { v: own.v - by } }[e.key]
    if (!to) return
    e.preventDefault()
    const next = { ...own, ...to }
    set({ h: next.h, s: clamp(next.s), v: clamp(next.v) })
  }
  const percent = (x: number) => `${Math.round(x * 100)}%`
  const body = (
    <>
      <div
        ref={area}
        className="glass-color-area"
        style={{ backgroundColor: `hsl(${own.h} 100% 50%)` }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          from(e)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && from(e)}
      >
        <span role="slider" tabIndex={0} aria-label="Strength and brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(own.s * 100)} aria-valuetext={`Strength ${percent(own.s)}, brightness ${percent(own.v)}`} style={{ left: percent(own.s), top: percent(1 - own.v), backgroundColor: hex }} onKeyDown={onKeyDown} />
      </div>
      <input type="range" className="glass-color-hue" min={0} max={359} value={Math.round(own.h) % 360} aria-label="Hue" aria-valuetext={`${Math.round(own.h)} degrees`} style={{ '--hue': `hsl(${own.h} 100% 50%)` } as CSSProperties} onChange={(e) => set({ ...own, h: Number(e.target.value) })} />
      <div className="glass-color-row">
        <span className="glass-color-now" style={{ backgroundColor: hex }} aria-hidden="true" />
        <label htmlFor={id} className="glass-unseen">
          {label}, as a code
        </label>
        <input
          id={id}
          value={typed ?? hex}
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          aria-invalid={typed !== null && !tidy(typed) ? true : undefined}
          onChange={(e) => {
            setTyped(e.target.value)
            const to = e.target.value.length >= 6 && tidy(e.target.value)
            if (to) {
              setHsv(toHsv(to))
              onChange(to)
            }
          }}
          onBlur={() => {
            take(typed ?? hex)
            setTyped(null)
          }}
          onKeyDown={(e) => e.key === 'Enter' && take(e.currentTarget.value)}
        />
        {picks && (
          <button
            type="button"
            className="glass-icon-button"
            aria-label="Pick a colour from the screen"
            onClick={async () => {
              // Escape closes it without a colour.
              const picked = await new (window as unknown as { EyeDropper: EyeDropper }).EyeDropper().open().catch(() => null)
              if (picked) take(picked.sRGBHex)
            }}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m11 5.5 3.5 3.5M12.5 7 5.5 14l-2 2.5M9.5 4.5l1.5 1L14 3a2 2 0 0 1 3 3l-2.500 3 1 1.500M5.500 14.500 13 7" />
            </svg>
          </button>
        )}
      </div>
      {swatches && (
        <div className="glass-color-swatches" style={{ '--across': Math.min(8, swatches.length) } as CSSProperties}>
          {swatches.map((swatch) => (
            <button key={swatch} type="button" aria-label={swatch} aria-pressed={tidy(swatch) === hex} style={{ backgroundColor: swatch }} onClick={() => take(swatch)} />
          ))}
        </div>
      )}
    </>
  )
  const names = `glass-color ${className}`
  if (inside)
    return (
      <div role="group" aria-label={label} className={names} style={style}>
        {body}
      </div>
    )
  return (
    <GlassPane radius={24} {...glass} role="group" aria-label={label} className={names} style={style}>
      {body}
    </GlassPane>
  )
}
