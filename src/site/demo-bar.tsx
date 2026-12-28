import { useLayoutEffect, useRef } from 'react'

import type { Paint } from '@/components/neoteric/engine/renderer'
import { GlassScene } from '@/components/neoteric/glass-scene'
import { GlassSegmented } from '@/components/neoteric/glass-segmented'

import { BACKDROPS, type Backdrop } from './backdrops'
import './demo-bar.css'
import { useTheme } from './theme'

// The controls around a preview are parts of the library too.

/** Squared paper, for the lens to bend. */
const paper = (ground: string, line: string, warm: string, cool: string): Paint => (ctx, w, h) => {
  ctx.fillStyle = ground
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createLinearGradient(0, 0, w, 0)
  glow.addColorStop(0, warm)
  glow.addColorStop(0.5, `${ground}00`)
  glow.addColorStop(1, cool)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  ctx.beginPath()
  for (let x = 8.5; x < w; x += 12) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
  }
  for (let y = 8.5; y < h; y += 12) {
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.strokeStyle = line
  ctx.stroke()
}
const PAPER = { light: paper('#eaf0f0', 'rgb(18 88 106 / 0.13)', '#f4a88266', '#8fc6cf80'), dark: paper('#0e1b22', 'rgb(190 232 238 / 0.1)', '#b5402c55', '#14586a80') }

export type View = 'preview' | 'code'
export type Size = 'desktop' | 'phone'

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export function DemoBar({ view, onView, size, onSize }: { view: View; onView: (view: View) => void; size: Size; onSize: (size: Size) => void }) {
  const theme = useTheme()
  return (
    <GlassScene paint={PAPER[theme]} appearance={theme} className="demo-glass">
      <GlassSegmented
        label="Show"
        value={view}
        onChange={(v) => onView(v as View)}
        options={[
          { value: 'preview', label: 'Preview' },
          { value: 'code', label: 'Code' },
        ]}
      />
      {view === 'preview' && (
        <GlassSegmented
          label="Width of the preview"
          className="demo-size"
          value={size}
          onChange={(v) => onSize(v as Size)}
          options={[
            { value: 'desktop', label: <><Icon d="M2.500 4h15v10h-15zM7 17h6" />Desktop</> },
            { value: 'phone', label: <><Icon d="M6 2.500h8v15H6zM9 15h2" />Phone</> },
          ]}
        />
      )}
    </GlassScene>
  )
}

/** The backdrop itself, small. */
function Swatch({ name, theme }: { name: Backdrop; theme: 'light' | 'dark' }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    ctx.setTransform(0.2, 0, 0, 0.2, 0, 0)
    BACKDROPS[name][theme](ctx, 280, 280)
  }, [name, theme])
  return <canvas ref={canvas} width={56} height={56} className="swatch" aria-hidden="true" />
}

type Choice = { value: Backdrop; onChange: (name: Backdrop) => void }
export function BackdropPicker({ value, onChange }: Choice) {
  const theme = useTheme()
  return (
    <GlassSegmented
      label="Backdrop"
      className="backdrops"
      value={value}
      onChange={(v) => onChange(v as Backdrop)}
      options={(Object.keys(BACKDROPS) as Backdrop[]).map((name) => ({ value: name, name: BACKDROPS[name].title, label: <Swatch name={name} theme={theme} /> }))}
    />
  )
}

export function BackdropBar(choice: Choice) {
  const theme = useTheme()
  return (
    <GlassScene paint={PAPER[theme]} appearance={theme} className="demo-glass">
      <BackdropPicker {...choice} />
      <span className="demo-said">{BACKDROPS[choice.value].title}</span>
    </GlassScene>
  )
}
