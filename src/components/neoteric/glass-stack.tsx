'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassButton } from './glass-button'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassStackProps<Item extends { id: string }> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** On the button that opens it. */
  label: string
  items: Item[]
  /** What a card shows. */
  children: (item: Item) => ReactNode
  /** Whether it is open. Leave it out, and it keeps that itself. */
  open?: boolean
  /** Whether it is open at first. */
  start?: boolean
  onOpen?: (open: boolean) => void
}

const GAP = 12
/** How far each card in the pile looks out under the one before it. */
const STEP = 12
const SEEN = 3

/** Cards in a pile that opens into a list, and closes again. */
export function GlassStack<Item extends { id: string }>({ label, items, children, open: given, start = false, onOpen, className = '', style, ...glass }: GlassStackProps<Item>) {
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const [own, setOwn] = useState(start)
  const open = given ?? own
  const [sizes, setSizes] = useState<{ width: number; heights: Record<string, number> }>({ width: 0, heights: {} })
  const ready = sizes.width > 0
  const ids = items.map((item) => item.id).join('\n')

  // The cards are as tall as what they hold at full width, in the pile too.
  useLayoutEffect(() => {
    const el = list.current!
    const read = () => {
      const bodies = [...el.querySelectorAll<HTMLElement>(':scope > li > * > .glass-stack-body')]
      setSizes({ width: el.clientWidth, heights: Object.fromEntries(bodies.map((body) => [body.dataset.id, body.offsetHeight])) })
    }
    read()
    const size = new ResizeObserver(read)
    size.observe(el)
    el.querySelectorAll('.glass-stack-body').forEach((body) => size.observe(body))
    return () => size.disconnect()
  }, [ids])
  useEffect(() => {
    if (ready) follow(700)
  }, [open, ids, ready])

  const turn = (to: boolean) => {
    if (to === open) return
    setOwn(to)
    onOpen?.(to)
  }
  const tall = (item?: Item) => (item ? (sizes.heights[item.id] ?? 0) : 0)
  const first = tall(items[0])
  let y = 0
  const tops = items.map((item) => {
    const top = y
    y += tall(item) + GAP
    return top
  })
  const height = open ? Math.max(0, y - GAP) : first + Math.min(SEEN - 1, Math.max(0, items.length - 1)) * STEP
  return (
    <div
      className={`glass-stack ${className}`}
      style={style}
      data-open={open ? '' : undefined}
      data-ready={ready ? '' : undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        e.stopPropagation()
        e.currentTarget.querySelector('button')!.focus()
        turn(false)
      }}
    >
      <GlassButton {...glass} aria-expanded={open} aria-controls={id} onClick={(e) => {
        // Safari leaves a pressed button without the focus, and Escape would not get here.
        e.currentTarget.focus()
        turn(!open)
      }}>
        {label}
        <small>{items.length}</small>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </GlassButton>
      <ul ref={list} id={id} role="list" aria-label={label} style={{ height: ready ? height : undefined, '--full': `${sizes.width}px` } as CSSProperties}>
        {items.map((item, i) => {
          const depth = open ? 0 : Math.min(i, SEEN)
          return (
            <li
              key={item.id}
              inert={!open && i > 0}
              data-under={!open && i > 0 ? '' : undefined}
              style={
                {
                  zIndex: items.length - i,
                  height: ready ? (open ? tall(item) : first) : undefined,
                  // The pile gets narrower downwards. Its cards keep their real width, so that the glass does not stretch.
                  left: depth * STEP,
                  right: depth * STEP,
                  opacity: depth >= SEEN ? 0 : 1,
                  translate: `0 ${open ? tops[i] : Math.min(depth, SEEN - 1) * STEP}px`,
                  transitionDelay: `${(open ? Math.min(i, 6) : 0) * 25}ms`,
                } as CSSProperties
              }
              // A press on the pile opens it. What can be pressed on the first card still works.
              onClick={(e) => !open && !(e.target as Element).closest('a, button, input, label') && turn(true)}
            >
              <GlassPane radius={22} {...glass} className="glass-stack-card">
                <div className="glass-stack-body" data-id={item.id}>
                  {children(item)}
                </div>
              </GlassPane>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
