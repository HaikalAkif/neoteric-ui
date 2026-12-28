'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTreeItem = { id: string; label: string; icon?: ReactNode; /** What it holds. An empty list is an empty folder. */ items?: GlassTreeItem[] }
export type GlassTreeProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  items: GlassTreeItem[]
  selected: string | null
  onSelect: (id: string) => void
  /** The ids that are open at first. */
  open?: string[]
}
type Row = { item: GlassTreeItem; level: number; place: number; of: number; parent: string | null }

/** Things inside things. The lens rests on the chosen one. */
export function GlassTree({ label, items, selected, onSelect, open: first = [], className = '', ...glass }: GlassTreeProps) {
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(() => new Set(first))
  const [at, setAt] = useState<string | null>(selected)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const moved = useRef(false)
  const typed = useRef({ text: '', when: 0 })

  const rows: Row[] = []
  const walk = (all: GlassTreeItem[], level: number, parent: string | null) =>
    all.forEach((item, i) => {
      rows.push({ item, level, place: i + 1, of: all.length, parent })
      if (item.items && open.has(item.id)) walk(item.items, level + 1, item.id)
    })
  walk(items, 1, null)
  // The one that Tab goes to: the last one used, if it is still in sight.
  const stop = rows.find((r) => r.item.id === at)?.item.id ?? rows.find((r) => r.item.id === selected)?.item.id ?? rows[0]?.item.id
  const shown = rows.some((r) => r.item.id === selected)

  useLayoutEffect(() => setOn(shown ? list.current!.querySelector<HTMLElement>(`[data-id="${CSS.escape(selected!)}"]`) : null), [selected, shown, open])
  useLayoutEffect(() => {
    if (!moved.current) return
    moved.current = false
    list.current!.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
  }, [at])

  const go = (id?: string) => {
    if (!id || id === at) return
    moved.current = true
    setAt(id)
  }
  const fold = (id: string, to = !open.has(id)) => {
    const next = new Set(open)
    if (to) next.add(id)
    else next.delete(id)
    setOpen(next)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const i = rows.findIndex((r) => r.item.id === stop)
    const { item, parent } = rows[i]
    const isOpen = !!item.items && open.has(item.id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(rows[i + 1]?.item.id),
      ArrowUp: () => go(rows[i - 1]?.item.id),
      Home: () => go(rows[0].item.id),
      End: () => go(rows.at(-1)!.item.id),
      ArrowRight: () => (item.items && !isOpen ? fold(item.id, true) : isOpen && item.items!.length ? go(item.items![0].id) : undefined),
      ArrowLeft: () => (isOpen ? fold(item.id, false) : go(parent ?? undefined)),
      Enter: () => press(item),
      ' ': () => press(item),
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (keys[e.key]) {
      e.preventDefault()
      return keys[e.key]()
    }
    if (e.key.length !== 1) return
    const t = typed.current
    t.text = (e.timeStamp - t.when < 700 ? t.text : '') + e.key.toLowerCase()
    t.when = e.timeStamp
    // One letter goes on to the next that starts with it; more letters stay where they fit.
    const from = t.text.length > 1 ? i : i + 1
    go([...rows.slice(from), ...rows.slice(0, from)].find((r) => r.item.label.toLowerCase().startsWith(t.text))?.item.id)
  }
  const press = (item: GlassTreeItem) => {
    setAt(item.id)
    if (item.items) fold(item.id)
    onSelect(item.id)
  }
  return (
    <GlassPane radius={22} lensRadius={11} {...glass} className={`glass-tree ${className}`} lensOn={on}>
      <ul ref={list} role="tree" aria-label={label} onKeyDown={onKeyDown}>
        {rows.map(({ item, level, place, of }) => (
          <li key={item.id} role="treeitem" data-id={item.id} data-lens-on={item.id === selected ? '' : undefined} aria-level={level} aria-posinset={place} aria-setsize={of} aria-expanded={item.items ? open.has(item.id) : undefined} aria-selected={item.id === selected} tabIndex={item.id === stop ? 0 : -1} style={{ '--level': level - 1 } as CSSProperties} onClick={() => press(item)}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {item.items && <path d="m6 3.500 4.500 4.500L6 12.500" />}
            </svg>
            {item.icon && <i aria-hidden="true">{item.icon}</i>}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </GlassPane>
  )
}
