'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { GlassButton, type GlassButtonProps } from './glass-button'
import { GlassPane } from './glass-pane'

export type GlassPopoverProps = Omit<GlassButtonProps, 'children' | 'title'> & {
  /** What the button says. */
  label: ReactNode
  title: string
  /** What it holds. A function is given a way to close it. */
  children: ReactNode | ((close: () => void) => ReactNode)
  align?: 'start' | 'end'
  /** CSS px. */
  width?: number
}

/** A button that opens a small pane beside it. The page stays usable. */
export function GlassPopover({ label, title, children, align = 'start', width = 280, ...button }: GlassPopoverProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const close = () => {
    setOpen(false)
    root.current!.querySelector('button')!.focus()
  }

  useLayoutEffect(() => {
    if (!open) return
    keepOnScreen(pane.current!)
    ;(pane.current!.querySelector<HTMLElement>('input, select, textarea, button, a[href]') ?? pane.current!).focus({ preventScroll: true })
    follow(300)
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  return (
    <div
      ref={root}
      className="glass-popover"
      onKeyDown={(e: KeyboardEvent) => {
        if (!open || e.key !== 'Escape') return
        e.stopPropagation()
        close()
      }}
      onBlur={(e: FocusEvent) => e.relatedTarget && !root.current!.contains(e.relatedTarget) && setOpen(false)}
    >
      <GlassButton {...button} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        {label}
      </GlassButton>
      {open && (
        <GlassPane ref={pane} id={id} role="dialog" aria-labelledby={`${id}-title`} tabIndex={-1} radius={22} look={button.look} appearance={button.appearance} plain={button.plain} className="glass-pop glass-popover-pane" data-align={align} style={{ width: `min(${width}px, 100vw - 24px)` }}>
          <h2 id={`${id}-title`}>{title}</h2>
          {typeof children === 'function' ? children(close) : children}
        </GlassPane>
      )}
    </div>
  )
}
