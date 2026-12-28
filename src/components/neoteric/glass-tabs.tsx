'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTab = { id: string; label: string; panel: ReactNode }

/** Views of one thing in a single pane. The lens glides to the open one. */
export function GlassTabs({ tabs, label, value, onChange, className = '', ...pane }: Omit<GlassPaneProps, 'children' | 'lensOn' | 'onChange'> & { tabs: GlassTab[]; label: string; /** Leave out to let it keep its own state. */ value?: string; onChange?: (id: string) => void }) {
  const id = useId()
  const [own, setOwn] = useState(tabs[0]?.id)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const open = value ?? own
  const go = (to: string) => {
    setOwn(to)
    onChange?.(to)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const at = tabs.findIndex((t) => t.id === open)
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + tabs.length) % tabs.length
    go(tabs[next].id)
    ;(list.current!.children[next] as HTMLElement).focus()
  }
  return (
    <GlassPane radius={24} lensRadius={16} {...pane} className={`glass-tabs ${className}`} lensOn={on}>
      <div ref={list} role="tablist" aria-label={label} className="glass-tabs-list" onKeyDown={onKeyDown}>
        {tabs.map((t) => (
          <button key={t.id} ref={t.id === open ? setOn : undefined} type="button" role="tab" id={`${id}-${t.id}`} aria-selected={t.id === open} aria-controls={`${id}-${t.id}-panel`} tabIndex={t.id === open ? 0 : -1} data-lens-on={t.id === open ? '' : undefined} onClick={() => go(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`${id}-${t.id}-panel`} aria-labelledby={`${id}-${t.id}`} hidden={t.id !== open} className="glass-tabs-panel">
          {t.panel}
        </div>
      ))}
    </GlassPane>
  )
}
