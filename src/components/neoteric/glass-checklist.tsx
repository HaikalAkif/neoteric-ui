'use client'

import { useId, useState, type CSSProperties, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTask = { id: string; label: string; detail?: ReactNode; done: boolean }
export type GlassChecklistProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  tasks: GlassTask[]
  onChange: (id: string, done: boolean) => void
  /** Said when nothing is left. */
  finished?: string
  /** Starts folded. */
  folded?: boolean
}

/** A few things to do before something else can happen. The ring fills, and a line runs through what is done. */
export function GlassChecklist({ label, tasks, onChange, finished = 'All done', folded = false, className = '', ...glass }: GlassChecklistProps) {
  const id = useId()
  const [open, setOpen] = useState(!folded)
  const done = tasks.filter((t) => t.done).length
  const all = done === tasks.length
  const next = tasks.find((t) => !t.done)
  return (
    <GlassPane radius={24} {...glass} role="group" aria-label={label} className={`glass-checklist ${className}`} data-open={open ? '' : undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open)
          follow(420)
        }}
      >
        <svg viewBox="0 0 40 40" width="40" height="40" data-all={all ? '' : undefined} style={{ '--share': done / Math.max(1, tasks.length) } as CSSProperties} aria-hidden="true">
          <circle cx="20" cy="20" r="16" />
          <circle cx="20" cy="20" r="16" pathLength="1" />
          <path d="m13 20.500 5 5 9.500-10.500" pathLength="1" />
        </svg>
        <span>
          <strong>{label}</strong>
          <small role="status">{all ? finished : open || !next ? `${done} of ${tasks.length} done` : `Next: ${next.label}`}</small>
        </span>
        <svg className="glass-checklist-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <div id={id} className="glass-checklist-body" inert={!open}>
        <ul role="list">
          {tasks.map((t, i) => (
            <li key={t.id}>
              <label className="glass-check">
                <input type="checkbox" checked={t.done} aria-describedby={t.detail ? `${id}-${i}` : undefined} onChange={(e) => onChange(t.id, e.target.checked)} />
                <span>
                  <span>{t.label}</span>
                </span>
              </label>
              {t.detail && <small id={`${id}-${i}`}>{t.detail}</small>}
            </li>
          ))}
        </ul>
      </div>
    </GlassPane>
  )
}
