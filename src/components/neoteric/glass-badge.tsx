'use client'

import { useContext, type ReactNode } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassBadgeProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & { children: ReactNode; /** A small light before the words, which can beat while something is going on. */ dot?: boolean | 'live' }

/** A word or a number about the thing beside it. Inside a pane it is an outline on that pane's glass. */
export function GlassBadge({ children, dot, className = '', style, ...glass }: GlassBadgeProps) {
  const inside = useContext(InPane)
  const body = (
    <>
      {dot && <i data-live={dot === 'live' ? '' : undefined} aria-hidden="true" />}
      {children}
    </>
  )
  if (inside)
    return (
      <span className={`glass-badge ${className}`} style={style}>
        {body}
      </span>
    )
  return (
    <GlassPane as="span" radius={14} {...glass} className={`glass-badge ${className}`} style={style}>
      {body}
    </GlassPane>
  )
}
