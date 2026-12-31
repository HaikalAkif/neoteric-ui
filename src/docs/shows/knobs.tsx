'use client'

import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'
import { GlassSlider } from '@/components/neoteric/glass-slider'

const KNOBS = ['frost', 'tint', 'refraction', 'saturation'] as const

// Stripes, so that there is something to bend.
const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  ctx.fillStyle = '#0f2f3d'
  ctx.fillRect(0, 0, width, height)
  const colours = ['#e07a45', '#14586a', '#f0b98a', '#1f7f95', '#b5402c']
  for (let x = -height, i = 0; x < width; x += 64, i++) {
    ctx.fillStyle = colours[i % colours.length]
    ctx.beginPath()
    ctx.moveTo(x, height)
    ctx.lineTo(x + height, 0)
    ctx.lineTo(x + height + 28, 0)
    ctx.lineTo(x + 28, height)
    ctx.fill()
  }
}

export default function Page() {
  const [look, setLook] = useState({ frost: 52, tint: 50, refraction: 67, saturation: 62 })
  return (
    <GlassScene
      paint={paint}
      look={look}
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}
    >
      <GlassPane radius={28} style={{ width: 'min(320px, 86%)', padding: '20px 24px' }}>
        {KNOBS.map((name) => (
          <GlassSlider
            key={name}
            label={name[0].toUpperCase() + name.slice(1)}
            value={look[name]}
            onChange={(value) => setLook({ ...look, [name]: value })}
          />
        ))}
      </GlassPane>
    </GlassScene>
  )
}
