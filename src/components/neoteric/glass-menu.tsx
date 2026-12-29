'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { GlassButton, type GlassButtonProps } from './glass-button'
import { GlassPane } from './glass-pane'

export type GlassMenuItem = { id: string; label: string; hint?: string; icon?: ReactNode; /** Draws a line above it. */ line?: boolean; disabled?: boolean; onSelect: () => void }

export type GlassMenuProps = Omit<GlassButtonProps, 'children'> & { label: ReactNode; items: GlassMenuItem[]; align?: 'start' | 'end'; /** Above the actions, such as whose menu it is. */ top?: ReactNode }

/** A button that opens a short list of actions. The lens marks the one that will run. */
export function GlassMenu({ label, items, align = 'start', top, ...button }: GlassMenuProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState<HTMLElement | null>(null)
  const last = useRef(false)

  const rows = () => [...list.current!.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled])')]
  const close = (refocus = true) => {
    setOpen(false)
    setAt(null)
    if (refocus) root.current!.querySelector('button')!.focus()
  }
  useLayoutEffect(() => {
    if (!open) return
    keepOnScreen(list.current!)
    rows().at(last.current ? -1 : 0)?.focus()
    last.current = false
    follow(300)
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && close(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      last.current = e.key === 'ArrowUp'
      return setOpen(true)
    }
    if (e.key === 'Escape') {
      e.stopPropagation()
      return close()
    }
    if (e.key === 'Tab') return close(false)
    const all = rows()
    const now = all.indexOf(document.activeElement as HTMLElement)
    if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      // A letter goes to the next action that starts with it.
      const after = [...all.slice(now + 1), ...all.slice(0, now + 1)]
      const name = (row: HTMLElement) => items.find((item) => item.id === row.dataset.id)!.label.toLowerCase()
      return after.find((row) => name(row).startsWith(e.key.toLowerCase()))?.focus()
    }
    const to = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: all.length - 1 }[e.key]
    if (to === undefined || !all.length) return
    e.preventDefault()
    all[(to + all.length) % all.length].focus()
  }
  return (
    <div ref={root} className="glass-menu" onKeyDown={onKeyDown}>
      <GlassButton {...button} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => (open ? close() : setOpen(true))}>
        {label}
      </GlassButton>
      {open && (
        <GlassPane ref={list} id={id} role="menu" radius={20} lensRadius={12} look={button.look} appearance={button.appearance} plain={button.plain} className="glass-pop glass-menu-list" data-align={align} lensOn={at}>
          {top && (
            <div role="presentation" className="glass-menu-top">
              {top}
            </div>
          )}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled || undefined}
              data-lens-on={at?.dataset.id === item.id ? '' : undefined}
              data-id={item.id}
              data-line={item.line ? '' : undefined}
              onFocus={(e) => setAt(e.currentTarget)}
              onPointerMove={(e) => !item.disabled && e.currentTarget !== document.activeElement && e.currentTarget.focus()}
              onClick={() => {
                if (item.disabled) return
                close()
                item.onSelect()
              }}
            >
              {item.icon && <i aria-hidden="true">{item.icon}</i>}
              <span>{item.label}</span>
              {item.hint && <small>{item.hint}</small>}
            </button>
          ))}
        </GlassPane>
      )}
    </div>
  )
}
