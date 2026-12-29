'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

import { fromBackdrop } from './engine/backdrop'
import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

/** Asks one thing over the whole page, which dims and waits. */
export function GlassDialog({ open, onClose, title, description, children, className = '', ...pane }: Omit<GlassPaneProps, 'title'> & { open: boolean; onClose: () => void; title: string; description?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = dialog.current!
    if (open && !el.open) {
      el.showModal()
      follow(500)
    } else if (!open && el.open) el.close()
  }, [open])
  return (
    <dialog ref={dialog} className={`glass-dialog ${className}`} aria-labelledby={`${id}-title`} aria-describedby={description ? `${id}-text` : undefined} onClose={onClose} {...fromBackdrop(onClose)}>
      <GlassPane radius={28} {...pane} present={open} className="glass-dialog-pane">
        <h2 id={`${id}-title`}>{title}</h2>
        {description && <p id={`${id}-text`}>{description}</p>}
        <div className="glass-dialog-body">{children}</div>
      </GlassPane>
    </dialog>
  )
}
