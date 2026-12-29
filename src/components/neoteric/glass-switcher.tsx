'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { fromBackdrop } from './engine/backdrop'
import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type SwitcherApp = { id: string; label: string; icon: ReactNode }
export type GlassSwitcherProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className'> & { label: string; apps: SwitcherApp[]; open: boolean; /** Where the lens starts. The second app by default, as that is the one used last. */ start?: string; onClose: () => void; onSelect: (id: string) => void }

/** The open apps in a row over the page. The lens moves along until one is taken. */
export function GlassSwitcher({ label, apps, open, start, onClose, onSelect, className = '', ...glass }: GlassSwitcherProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState(0)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const go = (to: number) => {
    const next = (to + apps.length) % apps.length
    setAt(next)
    dialog.current!.querySelectorAll<HTMLElement>('[role=option]')[next]?.focus()
  }
  useEffect(() => {
    const el = dialog.current!
    if (open && !el.open) {
      el.showModal()
      const first = apps.findIndex((a) => a.id === start)
      if (apps.length) go(first >= 0 ? first : Math.min(1, apps.length - 1))
      follow(400)
    } else if (!open && el.open) el.close()
  }, [open])
  const take = (id: string) => {
    onSelect(id)
    onClose()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Tab: at + (e.shiftKey ? -1 : 1), Home: 0, End: apps.length - 1 }[e.key]
    if (to === undefined || !apps.length) return
    e.preventDefault()
    go(to)
  }
  return (
    <dialog ref={dialog} className={`glass-switcher ${className}`} aria-label={label} onClose={onClose} {...fromBackdrop(onClose)}>
      <GlassPane radius={32} lensRadius={22} {...glass} present={open} role="listbox" aria-label={label} aria-orientation="horizontal" className="glass-switcher-pane" lensOn={open ? on : null} onKeyDown={onKeyDown}>
        {apps.map((app, i) => (
          <button key={app.id} ref={i === at ? setOn : undefined} type="button" role="option" aria-selected={i === at} tabIndex={i === at ? 0 : -1} data-lens-on={i === at ? '' : undefined} onPointerMove={() => i !== at && go(i)} onClick={() => take(app.id)}>
            <i aria-hidden="true">{app.icon}</i>
            <span>{app.label}</span>
          </button>
        ))}
      </GlassPane>
    </dialog>
  )
}
