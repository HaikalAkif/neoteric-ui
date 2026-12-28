'use client'

import { useContext, useState, type ComponentProps } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassButtonProps = ComponentProps<'button'> & Pick<GlassPaneProps, 'look' | 'appearance' | 'radius' | 'plain'>

/** A button of glass that lights up under the pointer. Inside a pane it is an outline on that pane's glass. */
export function GlassButton({ look, appearance, radius = 24, plain, className = '', children, ...rest }: GlassButtonProps) {
  const inside = useContext(InPane)
  const [face, setFace] = useState<HTMLElement | null>(null)
  const [hot, setHot] = useState(false)
  if (inside)
    return (
      <button type="button" {...rest} className={`glass-button ${className}`}>
        {children}
      </button>
    )
  return (
    <GlassPane
      {...({ type: 'button', ...rest } as object)}
      as="button"
      {...{ look, appearance, radius, plain }}
      className={`glass-press ${className}`}
      lensOn={hot && !rest.disabled ? face : null}
      lensRadius={radius - 4}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
    >
      <span ref={setFace} className="glass-press-face" data-lens-on={hot ? '' : undefined} />
      <span className="glass-press-text">{children}</span>
    </GlassPane>
  )
}
