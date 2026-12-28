'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type SidebarItem = { id: string; label: string; icon?: ReactNode; /** At the end of the row, such as a count. */ hint?: string; /** Makes it a link. */ href?: string }
export type GlassSidebarProps = Omit<GlassPaneProps, 'children' | 'lensOn' | 'onSelect'> & {
  label: string
  groups: { title?: string; items: SidebarItem[] }[]
  /** The id of the open place. */
  active: string
  onSelect?: (id: string) => void
  /** Icons only. Give it with `onCollapse` to show the button for it. */
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
}

/** The places of an app in a column. The lens rests on the open one and follows the pointer. */
export function GlassSidebar({ label, groups, active, onSelect, collapsed = false, onCollapse, className = '', ...pane }: GlassSidebarProps) {
  const root = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState<string | null>(null)
  const [row, setRow] = useState<HTMLElement | null>(null)
  const on = near ?? active
  useLayoutEffect(() => setRow(root.current!.querySelector<HTMLElement>(`[data-id="${CSS.escape(on)}"]`)), [on, groups])
  useLayoutEffect(() => follow(350), [collapsed])

  return (
    <GlassPane radius={24} lensRadius={14} {...pane} ref={root} as="nav" aria-label={label} className={`glass-sidebar ${className}`} data-collapsed={collapsed ? '' : undefined} lensOn={row} onPointerLeave={() => setNear(null)}>
      {groups.map(({ title, items }, i) => (
        <div key={title ?? i} role="group" aria-label={title}>
          {title && <h2>{title}</h2>}
          {items.map((item) => {
            const props = {
              'data-id': item.id,
              'data-lens-on': on === item.id ? '' : undefined,
              'aria-current': item.id === active ? ('page' as const) : undefined,
              title: collapsed ? item.label : undefined,
              onClick: () => onSelect?.(item.id),
              onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && setNear(item.id),
              children: (
                <>
                  {item.icon}
                  <span>{item.label}</span>
                  {item.hint && <small>{item.hint}</small>}
                </>
              ),
            }
            return item.href ? <a key={item.id} href={item.href} {...props} /> : <button key={item.id} type="button" {...props} />
          })}
        </div>
      ))}
      {onCollapse && (
        <button type="button" className="glass-sidebar-fold" aria-expanded={!collapsed} onClick={() => onCollapse(!collapsed)}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4h14v12H3zM8 4v12" />
          </svg>
          <span>{collapsed ? 'Show the names' : 'Hide the names'}</span>
        </button>
      )}
    </GlassPane>
  )
}
