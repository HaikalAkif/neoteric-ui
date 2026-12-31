'use client'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

// Draws the backdrop: an evening sky with a low sun.
const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#0b1d2a')
  sky.addColorStop(1, '#d8643a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#f3b27a'
  ctx.arc(width / 2, height * 0.74, 110, 0, Math.PI * 2)
  ctx.fill()
}

export default function Page() {
  return (
    <GlassScene
      paint={paint}
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}
    >
      <GlassPane style={{ padding: '32px 40px' }}>
        Hello from behind the glass
      </GlassPane>
    </GlassScene>
  )
}
