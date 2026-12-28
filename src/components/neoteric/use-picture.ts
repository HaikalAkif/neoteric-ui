'use client'

import { useEffect, useState } from 'react'

import type { Paint } from './engine/renderer'

/** Loads a picture that the glass may bend; null until it is there. One from another site needs that site's leave (CORS). */
export function usePicture(src: string) {
  const [paint, setPaint] = useState<Paint | null>(null)
  useEffect(() => {
    const picture = new Image()
    picture.crossOrigin = 'anonymous'
    picture.onload = () => setPaint(() => painter(picture))
    picture.src = src
    return () => {
      picture.onload = null
      setPaint(null)
    }
  }, [src])
  return paint
}

/** Fills the scene with a picture. It is scaled once for each size, so painting it again is cheap. */
function painter(picture: HTMLImageElement): Paint {
  const scaled = document.createElement('canvas')
  return (ctx, width, height) => {
    const { width: w, height: h } = ctx.canvas
    if (scaled.width !== w || scaled.height !== h) {
      scaled.width = w
      scaled.height = h
      const to = scaled.getContext('2d')!
      to.imageSmoothingQuality = 'high'
      to.drawImage(picture, 0, 0, w, h)
    }
    ctx.drawImage(scaled, 0, 0, width, height)
  }
}
