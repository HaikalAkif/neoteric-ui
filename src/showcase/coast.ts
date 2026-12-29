import { useEffect, useRef, useState } from 'react'

import type { Paint } from '@/components/neoteric/engine/renderer'

/** The light over a beach. Every tone is far enough from the ink of its theme for words to lie on it. */
type Coast = { sky: [string, string, string]; sun: string; hills: [string, string, string]; sea: [string, string]; glint: string; /** Where the sun is, and how high the hills are, from 0 to 1. */ at: [x: number, y: number, left: number, right: number] }
export type Beach = 'juara' | 'salang' | 'nipah' | 'tekek' | 'mukut'

const COASTS: Record<'light' | 'dark', Record<Beach, Coast>> = {
  light: {
    juara: { sky: ['#cfe6ea', '#fde9d2', '#ffcf9f'], sun: '#fff6e0', hills: ['#ebbd9f', '#d2a898', '#93bab4'], sea: ['#f4cfae', '#86c1c8'], glint: '#ffffff', at: [0.7, 0.5, 0.5, 0.3] },
    salang: { sky: ['#b4dfec', '#dff3f1', '#fdf3dc'], sun: '#fffbe8', hills: ['#a8d0c6', '#8fc0a8', '#7ab59f'], sea: ['#b5e4e0', '#62c1cc'], glint: '#ffffff', at: [0.3, 0.2, 0.3, 0.6] },
    nipah: { sky: ['#f2cfc6', '#fbd9bd', '#f7ab86'], sun: '#fff0d2', hills: ['#dba093', '#c98f8a', '#bd9198'], sea: ['#f0b79e', '#c99fa6'], glint: '#fff6ea', at: [0.5, 0.46, 0.42, 0.42] },
    tekek: { sky: ['#b2d2ef', '#d8e9f5', '#f7f1e2'], sun: '#ffffff', hills: ['#a9c3d4', '#92b7c2', '#86b5a3'], sea: ['#c2dfee', '#76aece'], glint: '#ffffff', at: [0.18, 0.24, 0.66, 0.24] },
    mukut: { sky: ['#cdcbe8', '#ecdfe9', '#fcdccb'], sun: '#fff3e6', hills: ['#beb7d3', '#a9aac4', '#8facb8'], sea: ['#d5cfe2', '#93adcb'], glint: '#ffffff', at: [0.62, 0.4, 0.95, 0.8] },
  },
  dark: {
    juara: { sky: ['#0a2230', '#33293a', '#964a2a'], sun: '#b45c2f', hills: ['#4a2a30', '#2a2430', '#12262c'], sea: ['#5a3530', '#0a1e27'], glint: '#e9a878', at: [0.7, 0.5, 0.5, 0.3] },
    salang: { sky: ['#04161f', '#0a3644', '#13606a'], sun: '#2f7f84', hills: ['#0c3a40', '#0a2c30', '#071f24'], sea: ['#0f5059', '#05202a'], glint: '#8fe0da', at: [0.3, 0.2, 0.3, 0.6] },
    nipah: { sky: ['#1b0f20', '#54202e', '#9c412d'], sun: '#b1522d', hills: ['#4b1c2a', '#2f1622', '#1c1019'], sea: ['#642a30', '#190e19'], glint: '#f0a27e', at: [0.5, 0.46, 0.42, 0.42] },
    tekek: { sky: ['#071528', '#12345a', '#2b5d84'], sun: '#4a7592', hills: ['#14314a', '#0e2436', '#0a1926'], sea: ['#1a4767', '#071827'], glint: '#a8d2ee', at: [0.18, 0.24, 0.66, 0.24] },
    mukut: { sky: ['#0c0d24', '#2a2352', '#6b3a63'], sun: '#8d4f6e', hills: ['#221d42', '#171633', '#0e1024'], sea: ['#3a2f60', '#0b0c20'], glint: '#d3b2e6', at: [0.62, 0.4, 0.95, 0.8] },
  },
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mixed = <T>(a: T, b: T, t: number): T => {
  if (typeof a === 'number') return (a + ((b as number) - a) * t) as T
  if (typeof a === 'string') {
    const [from, to] = [channels(a), channels(b as string)]
    return `#${from.map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}` as T
  }
  if (Array.isArray(a)) return a.map((v, i) => mixed(v, (b as unknown[])[i], t)) as T
  return Object.fromEntries(Object.entries(a as object).map(([key, v]) => [key, mixed(v, (b as Record<string, unknown>)[key], t)])) as T
}

/** Sky, a sun, hills one behind the other, and the sea with the light on it. */
const paintCoast = ({ sky, sun, hills, sea, glint, at: [x, y, left, right] }: Coast): Paint => (ctx, w, h) => {
  const line = h * 0.62
  const air = ctx.createLinearGradient(0, 0, 0, line)
  sky.forEach((tone, i) => air.addColorStop([0, 0.55, 1][i], tone))
  ctx.fillStyle = air
  ctx.fillRect(0, 0, w, line + 1)
  const [sx, sy, r] = [w * x, h * y, Math.min(w, h) * 0.13]
  const glow = ctx.createRadialGradient(sx, sy, r * 0.9, sx, sy, r * 4)
  glow.addColorStop(0, `${sun}99`)
  glow.addColorStop(1, `${sun}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, line + 1)
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.arc(sx, sy, r, 0, Math.PI * 2)
  ctx.fill()

  const unit = Math.max(w, 700)
  hills.forEach((tone, i) => {
    const tall = h * (0.34 - i * 0.09)
    const ridge = (px: number) => {
      const u = px / unit
      const peak = (centre: number, wide: number) => Math.exp(-(((px / w - centre) / wide) ** 2))
      const shape = left * peak(0.2 + i * 0.05, 0.2) + right * peak(0.84 - i * 0.07, 0.24) + 0.1
      return line - tall * (shape + 0.05 * Math.sin(u * 17 + i * 2) + 0.025 * Math.sin(u * 43 + i) + 0.012 * Math.sin(u * 97))
    }
    ctx.beginPath()
    ctx.moveTo(-4, line + 1)
    for (let px = -4; px <= w + 8; px += 4) ctx.lineTo(px, Math.min(line, ridge(px)))
    ctx.lineTo(w + 8, line + 1)
    ctx.fillStyle = tone
    ctx.fill()
  })

  const water = ctx.createLinearGradient(0, line, 0, h)
  sea.forEach((tone, i) => water.addColorStop(i, tone))
  ctx.fillStyle = water
  ctx.fillRect(0, line, w, h - line + 1)
  // Strokes of light, close together at the horizon and wide at the feet, brightest under the sun.
  ctx.fillStyle = glint
  for (let row = 0; row < 34; row++) {
    const depth = (row / 34) ** 1.7
    const top = line + 2 + depth * (h - line)
    for (let k = 0; k < 9; k++) {
      const chance = Math.abs(Math.sin(row * 127.1 + k * 311.7) * 43758.5453) % 1
      const cx = ((k + chance) / 9) * w
      const near = Math.exp(-(((cx - sx) / (w * (0.07 + depth * 0.16))) ** 2))
      const long = (14 + chance * 50) * (0.4 + depth * 1.9)
      ctx.globalAlpha = 0.07 + near * 0.4 * (1 - depth * 0.4)
      ctx.beginPath()
      ctx.ellipse(cx, top, long, 0.7 + depth * 2.2, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

const LONG = 620

/** The backdrop of a beach. From one to the next the light changes, instead of jumping. */
export function useCoast(beach: Beach, theme: 'light' | 'dark'): Paint {
  const goal = COASTS[theme][beach]
  const now = useRef(goal)
  const was = useRef(theme)
  const [paint, setPaint] = useState<Paint>(() => paintCoast(goal))
  useEffect(() => {
    const from = now.current
    if (from === goal) return
    const show = (coast: Coast) => {
      now.current = coast
      setPaint(() => paintCoast(coast))
    }
    // A new theme crosses the page as a band already.
    const jump = was.current !== theme || matchMedia('(prefers-reduced-motion: reduce)').matches
    was.current = theme
    if (jump) return show(goal)
    let frame = 0
    const start = performance.now()
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / LONG)
      show(t < 1 ? mixed(from, goal, t * t * (3 - 2 * t)) : goal)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [goal, theme])
  // The theme and the words change in the same moment.
  return was.current !== theme ? paintCoast(goal) : paint
}
