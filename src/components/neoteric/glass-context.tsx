'use client'

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import type { GlassMenuItem } from './glass-menu'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassContextProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** What the actions are for, such as the name of the photo. */
  label: string
  items: GlassMenuItem[]
  children: ReactNode
}

const EDGE = 12

/** Actions for something, at the place of a right click or a long press. */
export function GlassContext({ label, items, children, className = '', style, ...glass }: GlassContextProps) {
  const area = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<{ x: number; y: number } | null>(null)
  const [at, setAt] = useState<HTMLElement | null>(null)
  const press = useRef({ timer: 0, x: 0, y: 0, opened: false }).current
  const back = useRef<HTMLElement | null>(null)

  const show = (clientX: number, clientY: number) => {
    const box = area.current!.getBoundingClientRect()
    if (!open) back.current = document.activeElement as HTMLElement
    setAt(null)
    setOpen({ x: clientX - box.x, y: clientY - box.y })
  }
  const close = (refocus = true) => {
    setOpen(null)
    setAt(null)
    if (refocus) (back.current && area.current!.contains(back.current) ? back.current : area.current)?.focus({ preventScroll: true })
  }
  const rows = () => [...list.current!.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled])')]
  useLayoutEffect(() => {
    if (!open) return
    // It stays on the screen, whichever corner it was asked for in.
    const el = list.current!
    const box = area.current!.getBoundingClientRect()
    const fit = (wanted: number, start: number, size: number, room: number) => {
      const from = start + wanted
      return (from + size > room - EDGE && from - size > EDGE ? wanted - size : Math.min(wanted, Math.max(EDGE - start, room - EDGE - size - start)))
    }
    const [x, y] = [fit(open.x, box.x, el.offsetWidth, innerWidth), fit(open.y, box.y, el.offsetHeight, innerHeight)]
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.style.transformOrigin = `${open.x - x}px ${open.y - y}px`
    el.focus({ preventScroll: true })
    follow(300)
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !list.current?.contains(e.target as Node) && close(false)
    const gone = () => close(false)
    addEventListener('pointerdown', away)
    addEventListener('blur', gone)
    return () => {
      removeEventListener('pointerdown', away)
      removeEventListener('blur', gone)
    }
  }, [open])
  useEffect(() => () => clearTimeout(press.timer), [])

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      const asked = e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey) || (e.key === 'Enter' && e.target === area.current)
      if (!asked) return
      e.preventDefault()
      const box = (e.target as HTMLElement).getBoundingClientRect()
      return show(box.x + Math.min(48, box.width / 2), box.y + Math.min(48, box.height / 2))
    }
    const all = rows()
    const now = all.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault()
      e.stopPropagation()
      return close()
    }
    const to = { ArrowDown: now + 1, ArrowUp: now < 0 ? -1 : now - 1, Home: 0, End: all.length - 1 }[e.key]
    if (to === undefined || !all.length) return
    e.preventDefault()
    all[(to + all.length) % all.length].focus()
  }
  return (
    <div
      ref={area}
      role="group"
      aria-label={label}
      aria-haspopup="menu"
      tabIndex={0}
      className={`glass-context ${className}`}
      style={style}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => {
        e.preventDefault()
        if (list.current?.contains(e.target as Node) || press.opened) return
        show(e.clientX, e.clientY)
      }}
      // Not every phone says that something was pressed for long.
      onPointerDown={(e) => {
        press.opened = false
        if (e.pointerType !== 'touch' || list.current?.contains(e.target as Node)) return
        Object.assign(press, { x: e.clientX, y: e.clientY })
        press.timer = window.setTimeout(() => {
          press.opened = true
          navigator.vibrate?.(8)
          show(press.x, press.y)
        }, 480)
      }}
      onPointerMove={(e) => Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10 && clearTimeout(press.timer)}
      onPointerUp={() => clearTimeout(press.timer)}
      onPointerCancel={() => clearTimeout(press.timer)}
      onClickCapture={(e) => {
        // The finger that opened it lifts: that is not also a press on what is below.
        if (!press.opened) return
        press.opened = false
        if (list.current?.contains(e.target as Node)) return
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      {children}
      {open && (
        <GlassPane ref={list} role="menu" aria-label={label} tabIndex={-1} radius={20} lensRadius={12} {...glass} className="glass-menu-list glass-context-list" lensOn={at}>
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
