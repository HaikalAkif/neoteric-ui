'use client'

import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCrumb = { label: string; icon?: ReactNode; href?: string; onPress?: (e: MouseEvent) => void }

export type GlassBreadcrumbsProps = Omit<GlassPaneProps, 'children' | 'lensOn'> & {
  items: GlassCrumb[]
  label?: string
  /** With more than this many, those in the middle fold into one button that brings them out. */
  max?: number
}

/** The way back up from a page. The lens goes to the level that is pointed at, and long ways fold in the middle. */
export function GlassBreadcrumbs({ items, label = 'Breadcrumbs', max = Infinity, className = '', onPointerLeave, ...pane }: GlassBreadcrumbsProps) {
  const list = useRef<HTMLOListElement>(null)
  const [near, setNear] = useState<HTMLElement | null>(null)
  /** Brought out for this way only. Another page folds again. */
  const way = items.map((item) => item.label).join('\n')
  const [out, setOut] = useState<string | null>(null)
  const folded = items.length > Math.max(2, max) && out !== way
  // The first says where all of this is, and the last ones where one is now.
  const tail = Math.max(1, Math.max(2, max) - 1)
  const brought = useRef(false)

  useLayoutEffect(() => {
    follow(320)
    setNear(null)
    const room = list.current!
    // Where there is no room for all, the page itself is in sight.
    if (!brought.current) return void (room.scrollLeft = room.scrollWidth)
    brought.current = false
    room.querySelectorAll<HTMLElement>('a, button')[1]?.focus()
  }, [way, folded])

  const feel = {
    onPointerEnter: (e: { currentTarget: HTMLElement; pointerType: string }) => e.pointerType === 'mouse' && setNear(e.currentTarget),
    onFocus: (e: { currentTarget: HTMLElement }) => e.currentTarget.matches(':focus-visible') && setNear(e.currentTarget),
    onBlur: () => setNear(null),
  }
  const crumb = (item: GlassCrumb, i: number) => {
    const inside = (
      <>
        {item.icon}
        {item.label}
      </>
    )
    return (
      <li key={i} data-new={out === way && i > 0 && i < items.length - tail ? '' : undefined}>
        {i === items.length - 1 ? (
          <span aria-current="page">{inside}</span>
        ) : item.href ? (
          <a href={item.href} onClick={item.onPress} {...feel}>
            {inside}
          </a>
        ) : (
          <button type="button" onClick={item.onPress} {...feel}>
            {inside}
          </button>
        )}
      </li>
    )
  }
  return (
    <GlassPane
      radius={18}
      lensRadius={12}
      {...pane}
      as="nav"
      aria-label={label}
      className={`glass-crumbs ${className}`}
      lensOn={near}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        setNear(null)
      }}
    >
      <ol ref={list}>
        {folded ? (
          <>
            {crumb(items[0], 0)}
            <li>
              <button
                type="button"
                aria-label={`Show ${items.length - 1 - tail} more`}
                onClick={() => {
                  brought.current = true
                  setOut(way)
                }}
                {...feel}
              >
                <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <circle cx="3" cy="8" r="1.4" />
                  <circle cx="8" cy="8" r="1.4" />
                  <circle cx="13" cy="8" r="1.4" />
                </svg>
              </button>
            </li>
            {items.slice(-tail).map((item, i) => crumb(item, items.length - tail + i))}
          </>
        ) : (
          items.map(crumb)
        )}
      </ol>
    </GlassPane>
  )
}
