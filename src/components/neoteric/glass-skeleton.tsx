'use client'

import type { CSSProperties, ReactNode } from 'react'

export type GlassSkeletonProps = {
  /** Shows the shapes instead of what is inside. */
  busy: boolean
  children?: ReactNode
  /** Lines of text. The last one is shorter. */
  lines?: number
  /** A round shape before the lines, for a face or an icon. */
  round?: boolean
  /** A field above the lines, this high in CSS px, for a picture. */
  picture?: number
  className?: string
}

const WIDTHS = [94, 100, 88, 97, 91]

/** The shape of what is on its way. A band of light runs over it, and the real thing comes into focus in its place. For use inside a pane. */
export function GlassSkeleton({ busy, children, lines = 3, round, picture, className = '' }: GlassSkeletonProps) {
  return (
    <div className={`glass-skeleton ${className}`} aria-busy={busy}>
      {busy ? (
        <div className="glass-skeleton-shapes" data-round={round ? '' : undefined}>
          <span className="glass-unseen" role="status">
            Loading
          </span>
          {picture && <i style={{ height: picture }} data-picture="" />}
          {round && <i data-round="" />}
          <div>
            {Array.from({ length: lines }, (_, i) => (
              <i key={i} style={{ width: `${i === lines - 1 && lines > 1 ? 56 : WIDTHS[i % WIDTHS.length]}%`, '--i': i } as CSSProperties} />
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-skeleton-real">{children}</div>
      )}
    </div>
  )
}
