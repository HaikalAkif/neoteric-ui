'use client'

import { useRef, useState, type CSSProperties } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useWidth } from './use-chart'

export type GlassStep = { id: string; label: string; detail?: string }
export type GlassStepsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  steps: GlassStep[]
  /** Which one is open, from 0. The number of steps when all are done. */
  at: number
  /** Lets people go back to a step that is done. */
  onGo?: (step: number) => void
}

/** Where someone is on the way through a few steps. The line fills, and the lens rests on the open one. */
export function GlassSteps({ label, steps, at, onGo, className = '', style, ...glass }: GlassStepsProps) {
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < steps.length * 118
  const [on, setOn] = useState<HTMLElement | null>(null)
  const open = steps[at]
  return (
    <GlassPane ref={root} radius={26} lensRadius={999} {...glass} role="group" aria-label={label} className={`glass-steps ${className}`} data-narrow={narrow ? '' : undefined} style={{ '--count': steps.length, '--done': Math.min(1, at / Math.max(1, steps.length - 1)), ...style } as CSSProperties} lensOn={open ? on : null}>
      <ol role="list">
        {steps.map((step, i) => {
          const state = i < at ? 'done' : i === at ? 'now' : 'next'
          const face = (
            <>
              <i ref={i === at ? setOn : undefined} data-lens-on={i === at ? '' : undefined} aria-hidden="true">
                {state === 'done' ? (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 8.500 3.500 3.500L13 5" pathLength="1" />
                  </svg>
                ) : (
                  i + 1
                )}
              </i>
              <span className={narrow ? 'glass-unseen' : undefined}>
                {step.label}
                {state === 'done' && <span className="glass-unseen">, done</span>}
              </span>
            </>
          )
          return (
            <li key={step.id} data-state={state} aria-current={i === at ? 'step' : undefined}>
              {state === 'done' && onGo ? (
                <button type="button" onClick={() => onGo(i)}>
                  {face}
                </button>
              ) : (
                <div>{face}</div>
              )}
            </li>
          )
        })}
      </ol>
      {(narrow || open?.detail) && (
        <p key={at}>
          {narrow && <strong>{open ? open.label : 'All done'}</strong>}
          {open?.detail}
        </p>
      )}
    </GlassPane>
  )
}
