'use client'

import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSplitProps = Omit<ComponentProps<'div'>, 'children'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'radius'> & {
    /** Exactly two. Each gets a pane of its own. */
    children: [ReactNode, ReactNode]
    /** Names the handle for screen readers. */
    label?: string
    /** The share of the first pane, in percent. */
    start?: number
    min?: number
    max?: number
    /** One above the other. */
    stacked?: boolean
  }

/** Two panes that share their room. The handle between them moves the border. */
export function GlassSplit({ children, label = 'Resize', start = 50, min = 20, max = 80, stacked = false, look, appearance, plain, radius = 22, className = '', style, ...rest }: GlassSplitProps) {
  const root = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(start)
  const grip = useRef<{ id: number; off: number } | null>(null)
  const set = (to: number) => setAt(Math.min(max, Math.max(min, to)))
  useLayoutEffect(schedule, [at])
  const share = (e: PointerEvent) => {
    const box = root.current!.getBoundingClientRect()
    return stacked ? ((e.clientY - box.y) / box.height) * 100 : ((e.clientX - box.x) / box.width) * 100
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const [less, more] = stacked ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
    const to = { [less]: at - 2, [more]: at + 2, Home: min, End: max, Enter: start }[e.key]
    if (to === undefined) return
    e.preventDefault()
    set(to)
  }
  const glass = { look, appearance, plain, radius }
  return (
    <div {...rest} ref={root} className={`glass-split ${className}`} data-stacked={stacked ? '' : undefined} style={{ ...style, '--split': `minmax(0, ${at}fr) 16px minmax(0, ${100 - at}fr)` } as CSSProperties}>
      <GlassPane {...glass} className="glass-split-pane">
        {children[0]}
      </GlassPane>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={stacked ? 'horizontal' : 'vertical'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(at)}
        className="glass-split-handle"
        onKeyDown={onKeyDown}
        onDoubleClick={() => set(start)}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          grip.current = { id: e.pointerId, off: at - share(e) }
        }}
        onPointerMove={(e) => grip.current?.id === e.pointerId && set(share(e) + grip.current.off)}
        onLostPointerCapture={() => (grip.current = null)}
      />
      <GlassPane {...glass} className="glass-split-pane">
        {children[1]}
      </GlassPane>
    </div>
  )
}
