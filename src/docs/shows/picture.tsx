'use client'

import { useEffect, useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

const nothing: Paint = () => {}

/** Draws the picture so that it covers the whole scene. */
const cover = (image: HTMLImageElement): Paint => (ctx, w, h) => {
  const scale = Math.max(w / image.width, h / image.height)
  const [across, down] = [image.width * scale, image.height * scale]
  ctx.drawImage(image, (w - across) / 2, (h - down) / 2, across, down)
}

function usePicture(src: string) {
  const [paint, setPaint] = useState(() => nothing)
  useEffect(() => {
    let left = false
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = src
    image.decode().then(
      () => left || setPaint(() => cover(image)),
      () => console.warn(`${src} did not load`),
    )
    return () => {
      left = true
    }
  }, [src])
  return paint
}

export default function Page() {
  const paint = usePicture('/pictures/island-day.svg')
  return (
    <GlassScene
      paint={paint}
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}
    >
      <GlassPane style={{ padding: '32px 40px' }}>Pulau Tioman</GlassPane>
    </GlassScene>
  )
}
