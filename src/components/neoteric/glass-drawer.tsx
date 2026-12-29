'use client'

import { useEffect, useId, useRef } from 'react'

import { fromBackdrop } from './engine/backdrop'
import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassDrawerProps = Omit<GlassPaneProps, 'title'> & { open: boolean; onClose: () => void; title: string; side?: 'left' | 'right' | 'bottom' }

/** A tall pane that comes in from a side of the page, which dims and waits. */
export function GlassDrawer({ open, onClose, title, side = 'right', children, className = '', ...pane }: GlassDrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = dialog.current!
    if (open && !el.open) {
      el.showModal()
      follow(600)
    } else if (!open && el.open) el.close()
  }, [open])
  return (
    <dialog ref={dialog} className={`glass-drawer ${className}`} data-side={side} aria-labelledby={id} onClose={onClose} {...fromBackdrop(onClose)}>
      <GlassPane radius={28} {...pane} present={open} className="glass-drawer-pane">
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" className="glass-icon-button" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </button>
        </header>
        <div className="glass-drawer-body">{children}</div>
      </GlassPane>
    </dialog>
  )
}
