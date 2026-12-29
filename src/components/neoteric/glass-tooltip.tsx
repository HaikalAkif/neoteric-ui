'use client'

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTooltipProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  text: string
  side?: 'top' | 'bottom'
  /** How long the pointer must rest first, in ms. */
  delay?: number
  /** One element that can take the focus. */
  children: ReactElement<{ 'aria-describedby'?: string }>
}

/** A few words about a control, for the pointer and for the keyboard. */
export function GlassTooltip({ text, side = 'top', delay = 400, children, ...glass }: GlassTooltipProps) {
  const id = useId()
  const tip = useRef<HTMLDivElement>(null)
  const wait = useRef(0)
  const [open, setOpen] = useState(false)
  const show = (after: number) => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setOpen(true), after)
  }
  const hide = (after = 0) => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setOpen(false), after)
  }
  useEffect(() => () => clearTimeout(wait.current), [])
  useLayoutEffect(() => {
    if (!open) return
    keepOnScreen(tip.current!)
    follow(300)
    const escape = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && hide()
    addEventListener('keydown', escape)
    return () => removeEventListener('keydown', escape)
  }, [open])

  return (
    <span
      className="glass-tooltip"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show(delay)}
      // Time to move onto the words themselves.
      onPointerLeave={(e) => e.pointerType === 'mouse' && hide(120)}
      onPointerDown={() => hide()}
      onFocus={(e) => e.target.matches(':focus-visible') && show(0)}
      onBlur={() => hide()}
    >
      {cloneElement(children, { 'aria-describedby': open ? id : undefined })}
      {open && (
        <GlassPane as="span" ref={tip} id={id} role="tooltip" radius={12} {...glass} className="glass-pop glass-tooltip-pane" data-side={side} data-align="center">
          {text}
        </GlassPane>
      )}
    </span>
  )
}
