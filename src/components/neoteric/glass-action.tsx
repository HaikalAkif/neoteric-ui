'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { GlassButton, type GlassButtonProps } from './glass-button'

export type GlassActionState = 'idle' | 'busy' | 'done' | 'failed'
export type GlassActionProps = Omit<GlassButtonProps, 'onClick'> & {
  /** Does the work. The button waits for the promise, and fails when it is rejected. */
  onPress?: () => unknown
  icon?: ReactNode
  /** What it says while it works, when it has worked, and when it has not. */
  busy?: ReactNode
  done?: ReactNode
  failed?: ReactNode
  /** Sets the state from outside, for example from a form. */
  state?: GlassActionState
}

const MARKS: Record<Exclude<GlassActionState, 'idle'>, string> = { busy: 'M10 2.5a7.5 7.5 0 1 1-7.5 7.5', done: 'm5 10.5 3.5 3.5L15 6.5', failed: 'm6 6 8 8m0-8-8 8' }

/** A button for work that takes a moment. It turns, then says whether it worked, and is always as wide as its words. */
export function GlassAction({ onPress, icon, busy = 'Working', done = 'Done', failed = 'Try again', state: given, children, className = '', ...button }: GlassActionProps) {
  const [own, setOwn] = useState<GlassActionState>('idle')
  const state = given ?? own
  const run = useRef({ timer: 0, gone: false }).current
  useEffect(() => {
    run.gone = false
    return () => {
      run.gone = true
      clearTimeout(run.timer)
    }
  }, [])
  const press = async () => {
    if (state === 'busy' || !onPress) return
    clearTimeout(run.timer)
    setOwn('busy')
    let next: GlassActionState = 'done'
    try {
      await onPress()
    } catch {
      next = 'failed'
    }
    if (run.gone) return
    setOwn(next)
    // A failure stays until it is tried again.
    if (next === 'done') run.timer = window.setTimeout(() => setOwn('idle'), 2000)
  }
  const faces: [GlassActionState, ReactNode][] = [
    ['idle', children],
    ['busy', busy],
    ['done', done],
    ['failed', failed],
  ]
  return (
    // It stays pressable, so that it keeps the focus while it works.
    <GlassButton {...button} className={`glass-action ${className}`} aria-busy={state === 'busy' || undefined} aria-disabled={state === 'busy' || undefined} data-state={state} onClick={onPress ? press : undefined}>
      <span className="glass-action-faces" aria-live="polite">
        {faces.map(([name, words]) => (
          <span key={name} data-face={name} data-off={name === state ? undefined : ''} aria-hidden={name === state ? undefined : true}>
            {name === 'idle' ? (
              icon
            ) : (
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={MARKS[name]} pathLength="1" />
              </svg>
            )}
            {words}
          </span>
        ))}
      </span>
    </GlassButton>
  )
}
