'use client'

import { useState, type KeyboardEvent, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type DockItem = {
  id: string
  label: string
  icon: ReactNode
  /** Shown after the label, e.g. a shortcut. */
  hint?: string
  /** The item is on, or its window is open. */
  active?: boolean
  onPress: () => void
}

/** A row of the app's main places. The lens rests on the open one and follows the pointer and the keyboard. */
export function GlassDock({ items, label, className = '', onKeyDown: onKey, onPointerLeave, ...pane }: Omit<GlassPaneProps, 'children' | 'lensOn'> & { items: DockItem[]; label: string }) {
  const [near, setNear] = useState<string | null>(null)
  const [elements, setElements] = useState<Record<string, HTMLElement | null>>({})
  const [remember] = useState(() => new Map<string, (el: HTMLElement | null) => void>())
  const keep = (id: string) => {
    if (!remember.has(id)) remember.set(id, (el) => setElements((all) => (all[id] === el ? all : { ...all, [id]: el })))
    return remember.get(id)!
  }
  const on = near ?? items.find((i) => i.active)?.id
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKey?.(e)
    if (e.defaultPrevented) return
    const all = [...e.currentTarget.querySelectorAll('button')]
    const now = all.indexOf(document.activeElement as HTMLButtonElement)
    const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: all.length - 1 }[e.key]
    if (to === undefined || now < 0) return
    e.preventDefault()
    all[(to + all.length) % all.length].focus()
  }
  return (
    <GlassPane radius={24} lensRadius={16} {...pane} role="toolbar" aria-label={label} className={`glass-dock ${className}`} lensOn={on ? (elements[on] ?? null) : null} onPointerLeave={(e) => {
        onPointerLeave?.(e)
        setNear(null)
      }}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => (
        <button
          key={item.id}
          ref={keep(item.id)}
          type="button"
          aria-pressed={item.active}
          data-lens-on={on === item.id ? '' : undefined}
          onClick={item.onPress}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(item.id)}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setNear(item.id)}
          onBlur={() => setNear(null)}
        >
          {item.icon}
          <span>{item.label}</span>
          {item.hint && <kbd>{item.hint}</kbd>}
        </button>
      ))}
    </GlassPane>
  )
}
