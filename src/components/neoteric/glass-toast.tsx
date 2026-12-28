'use client'

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type ToastOptions = { /** A second line. */ detail?: string; action?: { label: string; onPress: () => void }; /** How long it stays, ms. 0 keeps it. */ stay?: number }
type Toast = ToastOptions & { id: number; text: string }

let toasts: Toast[] = []
let count = 0
const listeners = new Set<() => void>()
const none: Toast[] = []
const set = (next: Toast[]) => {
  toasts = next
  listeners.forEach((tell) => tell())
}
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

export const dismissToast = (id: number) => set(toasts.filter((t) => t.id !== id))

/** Says something from anywhere in the app. Needs one GlassToaster on the page. */
export function toast(text: string, options: ToastOptions = {}) {
  const id = ++count
  set([...toasts.slice(-3), { ...options, id, text }])
  return id
}

function Row({ id, text, detail, action, stay = 5000, ...pane }: Toast & Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'>) {
  const timer = useRef(0)
  const wait = () => {
    if (stay) timer.current = window.setTimeout(() => dismissToast(id), stay)
  }
  const hold = () => clearTimeout(timer.current)
  useEffect(() => {
    wait()
    return hold
  }, [])
  return (
    <GlassPane radius={20} {...pane} className="glass-toast" onPointerEnter={hold} onPointerLeave={wait} onFocus={hold} onBlur={wait}>
      <p>
        <strong>{text}</strong>
        {detail && <span>{detail}</span>}
      </p>
      {action && (
        <button
          type="button"
          className="glass-toast-action"
          onClick={() => {
            dismissToast(id)
            action.onPress()
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="glass-icon-button" aria-label="Dismiss" onClick={() => dismissToast(id)}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <path d="m4 4 8 8m0-8-8 8" />
        </svg>
      </button>
    </GlassPane>
  )
}

/** Where toasts appear. Put one inside the scene. */
export function GlassToaster({ className = '', ...pane }: Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className'>) {
  const all = useSyncExternalStore(listen, () => toasts, () => none)
  // The others move when one comes or goes.
  useLayoutEffect(() => follow(400), [all])
  return (
    <div role="status" className={`glass-toaster ${className}`}>
      {all.map((t) => (
        <Row key={t.id} {...t} {...pane} />
      ))}
    </div>
  )
}
