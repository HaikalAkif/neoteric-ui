'use client'

import { useState, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassActivityItem = {
  id: string
  title: string
  detail?: ReactNode
  /** When it was, in words. */
  time?: string
  /** `done` by default. */
  state?: 'done' | 'now' | 'ahead' | 'failed'
  icon?: ReactNode
}
export type GlassActivityProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & { label: string; items: GlassActivityItem[] }

const SAID = { done: 'Done', now: 'Now', ahead: 'Still to come', failed: 'Failed' }

/** What happened, one after the other, and what is still to come. The lens rests on what goes on now. */
export function GlassActivity({ label, items, className = '', ...glass }: GlassActivityProps) {
  const [on, setOn] = useState<HTMLElement | null>(null)
  const now = items.find((item) => item.state === 'now')
  return (
    <GlassPane radius={24} lensRadius={14} {...glass} className={`glass-activity ${className}`} lensOn={now ? on : null}>
      <h3>{label}</h3>
      <ol role="list" aria-label={label}>
        {items.map((item) => {
          const { id, title, detail, time, state = 'done', icon } = item
          return (
            <li key={id} ref={item === now ? setOn : undefined} data-state={state} data-lens-on={item === now ? '' : undefined} aria-current={item === now ? 'step' : undefined}>
              <i aria-hidden="true">
                {icon ??
                  (state === 'done' || state === 'failed' ? (
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d={state === 'done' ? 'm3.500 8.5 3 3 6-7' : 'm4.500 4.5 7 7m0-7-7 7'} />
                    </svg>
                  ) : null)}
              </i>
              <div>
                <strong>{title}</strong>
                <span className="glass-unseen">. {SAID[state]}.</span>
                {detail && <div>{detail}</div>}
              </div>
              {time && <small>{time}</small>}
            </li>
          )
        })}
      </ol>
    </GlassPane>
  )
}
