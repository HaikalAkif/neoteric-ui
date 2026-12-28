'use client'

import { useId, useLayoutEffect, useState, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassFold = { id: string; title: ReactNode; body: ReactNode }

/** Questions and their answers, or settings that are rarely needed. One is open at a time, unless `several`. */
export function GlassAccordion({ items, open: first = [], several = false, heading: Heading = 'h3', className = '', ...pane }: Omit<GlassPaneProps, 'children' | 'lensOn'> & { items: GlassFold[]; /** The ids that are open at the start. */ open?: string[]; several?: boolean; heading?: 'h2' | 'h3' | 'h4' }) {
  const id = useId()
  const [open, setOpen] = useState(first)
  const [near, setNear] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => follow(450), [open])
  const press = (item: string) => setOpen((now) => (now.includes(item) ? now.filter((o) => o !== item) : several ? [...now, item] : [item]))
  return (
    <GlassPane radius={24} lensRadius={16} {...pane} className={`glass-accordion ${className}`} lensOn={near} onPointerLeave={() => setNear(null)}>
      {items.map((item) => {
        const on = open.includes(item.id)
        return (
          <section key={item.id} data-open={on ? '' : undefined}>
            <Heading>
              <button
                type="button"
                id={`${id}-${item.id}`}
                aria-expanded={on}
                aria-controls={`${id}-${item.id}-body`}
                data-lens-on={near?.id === `${id}-${item.id}` ? '' : undefined}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(e.currentTarget)}
                onClick={() => press(item.id)}
              >
                <span>{item.title}</span>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </button>
            </Heading>
            <div id={`${id}-${item.id}-body`} role="region" aria-labelledby={`${id}-${item.id}`} className="glass-accordion-body" inert={!on}>
              <div>
                <div>{item.body}</div>
              </div>
            </div>
          </section>
        )
      })}
    </GlassPane>
  )
}
