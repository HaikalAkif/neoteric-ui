'use client'

import { useMemo, useState, type ComponentProps } from 'react'

import type { Paint } from './engine/renderer'
import { GlassBadge } from './glass-badge'
import { GlassPane } from './glass-pane'
import { GlassScene } from './glass-scene'
import { usePicture } from './use-picture'

export type GlassCompareProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What is compared, for screen readers. */
  label: string
  before: { src: string; alt: string; label?: string }
  /** The same size as the first. */
  after: { src: string; alt: string; label?: string }
  /** Where the handle is at first, from 0 to 100. */
  start?: number
}

const CLEAR = { blur: 0, saturate: 1, brightness: 1.06, contrast: 1, tintAlpha: 0, depth: 1.8, bezel: 0.4, zoom: 1.15, dispersion: 0.14, gloss: 0.4 }
const nothing: Paint = () => {}

/** Two pictures and a handle of clear glass between them, which bends the seam. */
export function GlassCompare({ label, before, after, start = 50, className = '', ...rest }: GlassCompareProps) {
  const [at, setAt] = useState(start)
  const left = usePicture(before.src)
  const right = usePicture(after.src)
  const paint = useMemo<Paint>(() => {
    if (!left || !right) return nothing
    return (ctx, width, height) => {
      const seam = (at / 100) * width
      right(ctx, width, height)
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, seam, height)
      ctx.clip()
      left(ctx, width, height)
      ctx.restore()
      ctx.fillStyle = '#fff'
      ctx.fillRect(seam - 1, 0, 2, height)
    }
  }, [left, right, at])
  return (
    <div {...rest} role="group" aria-label={label} className={`glass-compare ${className}`}>
      <img src={after.src} alt={after.alt} crossOrigin="anonymous" draggable={false} />
      <span role="img" aria-label={before.alt} className="glass-unseen" />
      <GlassScene paint={paint} className="glass-compare-scene">
        <GlassBadge className="glass-compare-name" style={{ opacity: at > 22 ? 1 : 0 }}>
          {before.label ?? 'Before'}
        </GlassBadge>
        <GlassBadge className="glass-compare-name" style={{ opacity: at < 78 ? 1 : 0 }}>
          {after.label ?? 'After'}
        </GlassBadge>
        <input type="range" min={0} max={100} step={0.5} value={at} aria-label={`${before.label ?? 'Before'} and ${after.label ?? 'after'}`} aria-valuetext={`${Math.round(at)}% ${before.label ?? 'before'}`} onChange={(e) => setAt(Number(e.target.value))} />
        {left && right && (
          <GlassPane radius={30} optics={CLEAR} readable={false} aria-hidden="true" className="glass-compare-handle" style={{ left: `${at}%` }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />
            </svg>
          </GlassPane>
        )}
      </GlassScene>
    </div>
  )
}
