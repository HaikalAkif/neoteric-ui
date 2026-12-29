'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useStage } from './glass-stage'
import { useDrag } from './use-drag'

/** A pane with a title that can be moved about, and grows or shrinks to what it holds. */
export function GlassWindow({ title, open, onClose, children, className = '', ...pane }: Omit<GlassPaneProps, 'title'> & { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const stage = useStage()
  const { element, pane: drag, handle } = useDrag(() => stage?.wake())
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const fit = new ResizeObserver(() => {
      outer.current!.style.height = `${inner.current!.offsetHeight}px`
    })
    fit.observe(inner.current!)
    return () => fit.disconnect()
  }, [])

  return (
    <div ref={element} className={`glass-window ${className}`} data-open={open ? '' : undefined} inert={!open} {...drag}>
      <GlassPane radius={24} {...pane} present={open} role="region" aria-label={title}>
        <div ref={outer} className="glass-window-size">
          <div ref={inner} className="glass-window-body">
            <div className="glass-window-top">
              <h2>{title}</h2>
              <button type="button" className="glass-icon-button" data-grip="" aria-label="Move the window with the arrow keys" {...handle}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                  {[3, 8, 13].flatMap((x) => [5.5, 10.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" />))}
                </svg>
              </button>
              <button type="button" className="glass-icon-button" aria-label={`Close ${title}`} onClick={onClose}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <path d="m4 4 8 8m0-8-8 8" />
                </svg>
              </button>
            </div>
            {children}
          </div>
        </div>
      </GlassPane>
    </div>
  )
}
