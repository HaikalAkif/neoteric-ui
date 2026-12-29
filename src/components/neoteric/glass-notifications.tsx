'use client'

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { cutAtScreen } from './engine/place'
import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassNotification = { id: string; app: string; title: string; text?: string; /** Such as "4 min ago". */ time?: string; icon?: ReactNode; onPress?: () => void }
type Glass = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'>

const AWAY = 96
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Card({ item, at, piled, glass, onDismiss, onOpen }: { item: GlassNotification; at: number; piled: boolean; glass: Glass; onDismiss: () => void; onOpen?: () => void }) {
  const row = useRef<HTMLLIElement>(null)
  const from = useRef<{ x: number; moved: boolean } | null>(null)
  const under = piled && at > 0

  const place = (x: number, ms = 0) => {
    const { style, parentElement: list } = row.current!
    if (x > 0) cutAtScreen(list!, true)
    else setTimeout(() => list?.isConnected && !from.current && cutAtScreen(list, false), ms)
    style.transition = ms ? `translate ${ms}ms, opacity ${ms}ms` : 'none'
    style.translate = x ? `${x}px` : ''
    style.opacity = x ? String(Math.max(0, 1 - Math.abs(x) / 360)) : ''
    if (ms) follow(ms + 50)
    else schedule()
  }
  const leave = (way: number) => {
    if (still()) return onDismiss()
    place(way * 420, 220)
    setTimeout(onDismiss, 200)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!from.current) return
    const x = e.clientX - from.current.x
    if (!from.current.moved && Math.abs(x) < 6) return
    if (!from.current.moved) {
      from.current.moved = true
      row.current!.setPointerCapture(e.pointerId)
    }
    place(x)
  }
  const onPointerUp = (e: PointerEvent) => {
    const start = from.current
    from.current = null
    if (!start?.moved) return
    // The press that ends a drag is not a press on what is under it.
    const li = row.current!
    const swallow = (click: Event) => (click.preventDefault(), click.stopPropagation())
    li.addEventListener('click', swallow, { capture: true })
    setTimeout(() => li.removeEventListener('click', swallow, { capture: true }))
    const x = e.clientX - start.x
    if (Math.abs(x) > AWAY) leave(Math.sign(x))
    else place(0, 220)
  }
  const body = (
    <>
      {item.icon && <i aria-hidden="true">{item.icon}</i>}
      <span>
        <small>
          {item.app}
          {item.time && <time>{item.time}</time>}
        </small>
        <strong>{item.title}</strong>
        {item.text && <span>{item.text}</span>}
      </span>
    </>
  )
  const press = onOpen ?? item.onPress
  return (
    <li
      ref={row}
      aria-hidden={under || undefined}
      inert={under}
      style={{ '--depth': at, zIndex: 10 - at } as CSSProperties}
      onPointerDown={(e) => {
        if (e.button === 0) from.current = { x: e.clientX, moved: false }
      }}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        from.current = null
        place(0, 220)
      }}
    >
      <GlassPane radius={22} {...glass} className="glass-note">
        {press ? (
          <button type="button" className="glass-note-body" aria-expanded={onOpen ? false : undefined} onClick={press}>
            {body}
          </button>
        ) : (
          <div className="glass-note-body">{body}</div>
        )}
        <button type="button" className="glass-icon-button" aria-label={`Dismiss ${item.title}`} onClick={() => leave(1)}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 8 8m0-8-8 8" />
          </svg>
        </button>
      </GlassPane>
    </li>
  )
}

/** Notifications in a pile that opens into a list. Drag one aside to dismiss it. */
export function GlassNotifications({ label, items, onDismiss, onClear, className = '', style, ...glass }: Glass & { label: string; items: GlassNotification[]; onDismiss: (id: string) => void; /** Adds a button for all of them at once. */ onClear?: () => void; className?: string; style?: CSSProperties }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const piled = !open && items.length > 1
  useLayoutEffect(() => follow(450), [open, items])
  const list = useRef<HTMLUListElement>(null)
  useLayoutEffect(() => cutAtScreen(list.current!, false), [items])
  /** The card that was asked to go while the focus was in the list. */
  const lost = useRef<{ id: string; at: number } | null>(null)
  useLayoutEffect(() => {
    const was = lost.current
    if (!was) return
    const [now, all] = [document.activeElement, list.current!.parentElement!]
    // The page may take its time, or keep the card. The focus is only looked after while it is here.
    if (items.some((item) => item.id === was.id)) return void (all.contains(now) || (lost.current = null))
    lost.current = null
    if (now && now !== document.body) return
    const next = list.current!.children[Math.min(was.at, items.length - 1)]
    ;(next?.querySelector<HTMLElement>('.glass-icon-button') ?? all).focus({ preventScroll: true })
  }, [items])
  const dismiss = (item: GlassNotification, i: number) => {
    lost.current = list.current!.contains(document.activeElement) ? { id: item.id, at: i } : null
    onDismiss(item.id)
  }
  return (
    <section tabIndex={-1} className={`glass-notes ${className}`} aria-labelledby={id} style={style}>
      <h2 id={id} className="glass-unseen">
        {label}, {items.length}
      </h2>
      {open && items.length > 1 && (
        <GlassPane radius={16} {...glass} className="glass-notes-top">
          <button type="button" aria-expanded onClick={() => setOpen(false)}>
            Show less
          </button>
          {onClear && (
            <button type="button" onClick={() => {
                lost.current = { id: items[0].id, at: 0 }
                onClear()
              }}
            >
              Clear all
            </button>
          )}
        </GlassPane>
      )}
      <ul ref={list} data-piled={piled ? Math.min(3, items.length) : undefined}>
        {items.slice(0, piled ? 3 : undefined).map((item, i) => (
          <Card key={item.id} item={item} at={i} piled={piled} glass={glass} onDismiss={() => dismiss(item, i)} onOpen={piled ? () => setOpen(true) : undefined} />
        ))}
      </ul>
    </section>
  )
}
