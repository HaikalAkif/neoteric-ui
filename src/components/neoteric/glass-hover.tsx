'use client'

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassHoverProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  /** What the pane shows. It may hold links and buttons. Use spans in it when it stands in a paragraph. */
  card: ReactNode
  /** Names the pane for screen readers. */
  label: string
  side?: 'top' | 'bottom'
  /** CSS px. */
  width?: number
  /** How long the pointer must rest first, in ms. */
  delay?: number
  /** One element that can take the focus, such as a link. */
  children: ReactElement<{ 'aria-expanded'?: boolean; 'aria-controls'?: string }>
}

/** A closer look at a person, a place or a link, before anyone goes there. */
export function GlassHover({ card, label, side = 'bottom', width = 300, delay = 320, children, ...glass }: GlassHoverProps) {
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const wait = useRef(0)
  const [open, setOpen] = useState(false)
  const later = (next: boolean, ms: number) => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setOpen(next), ms)
  }
  useEffect(() => () => clearTimeout(wait.current), [])
  useLayoutEffect(() => {
    if (!open) return
    keepOnScreen(pane.current!)
    follow(320)
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false)
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (pane.current!.contains(document.activeElement)) (root.current!.firstElementChild as HTMLElement).focus()
      later(false, 0)
    }
    addEventListener('pointerdown', away)
    addEventListener('keydown', escape)
    return () => {
      removeEventListener('pointerdown', away)
      removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <span
      ref={root}
      className="glass-tooltip glass-hover"
      onPointerEnter={(e) => e.pointerType === 'mouse' && later(true, open ? 0 : delay)}
      // Time to move onto the pane. It stays for a keyboard that is on it.
      onPointerLeave={(e) => e.pointerType === 'mouse' && !pane.current?.querySelector(':focus-visible') && later(false, 180)}
      onFocus={(e) => e.target.matches(':focus-visible') && later(true, 0)}
      onBlur={(e) => !root.current!.contains(e.relatedTarget) && later(false, 0)}
    >
      {cloneElement(children, { 'aria-expanded': open, 'aria-controls': open ? id : undefined })}
      {open && (
        <GlassPane as="span" ref={pane} id={id} role="group" aria-label={label} radius={22} {...glass} className="glass-pop glass-hover-pane" data-side={side} data-align="center" style={{ width: `min(${width}px, 100vw - 24px)` }}>
          {card}
        </GlassPane>
      )}
    </span>
  )
}
