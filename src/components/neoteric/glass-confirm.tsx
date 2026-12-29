'use client'

import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'
import { useFit } from './use-fit'

export type GlassConfirmProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  children: ReactNode
  icon?: ReactNode
  /** The question, such as “Delete 3 photos?”. */
  ask: string
  yes?: string
  no?: string
  /** Said when it is done. */
  done?: string
  failed?: string
  /** Does it. The button waits for the promise, and says so when it is rejected. */
  onConfirm: () => unknown
  /** Shows a way back for a few seconds. */
  onUndo?: () => void
  disabled?: boolean
}

type State = 'rest' | 'asks' | 'busy' | 'done' | 'failed'

/** A button that grows into a question, and asks it in its own place instead of over the page. */
export function GlassConfirm({ children, icon, ask, yes = 'Delete', no = 'Keep', done = 'Deleted', failed = 'It did not work', onConfirm, onUndo, disabled, className = '', style, ...glass }: GlassConfirmProps) {
  const inside = useContext(InPane)
  const root = useRef<HTMLElement>(null)
  const [state, setState] = useState<State>('rest')
  const run = useRef({ timer: 0, gone: false }).current
  /** Whether the keyboard was here, so that it goes on with what comes next. */
  const held = useRef(false)
  const to = (next: State) => {
    held.current = root.current!.contains(document.activeElement)
    setState(next)
  }
  useFit(root, () => state + root.current!.textContent)
  useEffect(() => {
    run.gone = false
    return () => {
      run.gone = true
      clearTimeout(run.timer)
    }
  }, [])
  useEffect(() => {
    if (held.current) root.current!.querySelector<HTMLElement>('[data-first]')?.focus()
    held.current = false
    clearTimeout(run.timer)
    if (state === 'done') run.timer = window.setTimeout(() => to('rest'), onUndo ? 5000 : 2200)
  }, [state])
  const confirm = async () => {
    to('busy')
    let next: State = 'done'
    try {
      await onConfirm()
    } catch {
      next = 'failed'
    }
    if (!run.gone) to(next)
  }
  const asks = state === 'asks' || state === 'failed'
  const face = (
    <>
      {state === 'rest' && (
        <button type="button" data-first="" data-whole="" disabled={disabled} onClick={() => to('asks')}>
          {icon}
          {children}
        </button>
      )}
      {asks && (
        <>
          <span>{state === 'failed' ? failed : ask}</span>
          <button type="button" data-first="" onClick={() => to('rest')}>
            {no}
          </button>
          <button type="button" data-yes="" onClick={confirm}>
            {yes}
          </button>
        </>
      )}
      {state === 'busy' && (
        <span data-first="" tabIndex={-1} aria-label={yes}>
          <svg className="glass-confirm-wait" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
            <path d="M10 2.500a7.500 7.500 0 1 1-7.500 7.500" />
          </svg>
        </span>
      )}
      {state === 'done' && (
        <>
          <span data-first={onUndo ? undefined : ''} tabIndex={-1}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path className="glass-confirm-tick" d="m5 10.500 3.500 3.500L15 6.500" pathLength="1" />
            </svg>
            {done}
          </span>
          {onUndo && (
            <button
              type="button"
              data-first=""
              onClick={() => {
                onUndo()
                to('rest')
              }}
            >
              Undo
            </button>
          )}
        </>
      )}
    </>
  )
  const props = {
    ref: root as never,
    role: 'group',
    'aria-label': asks ? ask : undefined,
    'data-state': state,
    className: `glass-confirm ${className}`,
    style,
    onKeyDown: (e: { key: string; stopPropagation: () => void }) => {
      if (e.key !== 'Escape' || !asks) return
      e.stopPropagation()
      to('rest')
    },
    onBlur: (e: { relatedTarget: EventTarget | null }) => asks && e.relatedTarget && !root.current!.contains(e.relatedTarget as Node) && setState('rest'),
  }
  return (
    <>
      {inside ? (
        <div {...props}>{face}</div>
      ) : (
        <GlassPane radius={24} {...glass} {...props}>
          {face}
        </GlassPane>
      )}
      <span role="status" className="glass-unseen">
        {state === 'done' ? done : state === 'failed' ? failed : ''}
      </span>
    </>
  )
}
