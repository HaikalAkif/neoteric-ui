'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useStage } from './glass-stage'

export type GlassKanbanCard = { id: string; title: string; detail?: ReactNode }
export type GlassKanbanColumn<Card extends GlassKanbanCard = GlassKanbanCard> = { id: string; title: string; cards: Card[] }
/** What was moved, and its new place counted from 0. */
export type GlassKanbanMove = { card: string; from: string; to: string; index: number }
export type GlassKanbanProps<Card extends GlassKanbanCard> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  columns: GlassKanbanColumn<Card>[]
  onChange: (columns: GlassKanbanColumn<Card>[], move: GlassKanbanMove) => void
  /** What a card shows, in place of its title and detail. */
  children?: (card: Card) => ReactNode
}

/** A place on the board: a column and a row in it, counted without the card on the move. */
type Place = { column: number; index: number }
/** `held` is by hand, with the card under the pointer. Otherwise the keys move it. */
type Lifted = { id: string; from: Place; over: Place; held: boolean; width: number; height: number; x: number; y: number }
type Press = { id: string; pointer: number; card: HTMLElement; x: number; y: number; timer: number; touch: boolean }

const LONG_PRESS = 260
const EDGE = 48
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const same = (a: Place, b: Place) => a.column === b.column && a.index === b.index
const snap = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio

/** Cards in columns. A card is lifted by hand or with the keys, and the lens shows where it will land. */
export function GlassKanban<Card extends GlassKanbanCard>({ label, columns, onChange, children, className = '', style, ...glass }: GlassKanbanProps<Card>) {
  const root = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const help = useId()
  // Glass on a stage must not lie over other glass.
  const onStage = useStage() !== null
  const [lifted, setLifted] = useState<Lifted | null>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [news, setNews] = useState('')
  const live = useRef(lifted)
  const press = useRef<Press | null>(null)
  const pointer = useRef({ x: 0, y: 0, gripX: 0, gripY: 0, frame: 0 })
  const before = useRef<Map<string, DOMRect> | null>(null)
  const focus = useRef<string | null>(null)
  const landing = useRef(false)
  /** The press that is ending moved a card, so it is not also a press on the handle. */
  const dragged = useRef(false)

  const card = lifted && columns.flatMap((c) => c.cards).find((c) => c.id === lifted.id)
  const others = (column: number, id: string) => columns[column].cards.filter((c) => c.id !== id)
  const cardsOf = () => [...board.current!.querySelectorAll<HTMLElement>('[data-card]:not([data-away])')]

  /** Remembers where the cards are, so that they glide from there. */
  const change = (next: Lifted | null) => {
    before.current = new Map(cardsOf().map((el) => [el.dataset.card!, el.getBoundingClientRect()]))
    live.current = next
    setLifted(next)
  }
  useLayoutEffect(() => {
    const was = before.current
    before.current = null
    if (was && !still())
      for (const el of cardsOf()) {
        const old = was.get(el.dataset.card!)
        if (!old) continue
        el.getAnimations().forEach((a) => a.id === 'glass-aside' && a.cancel())
        const now = el.getBoundingClientRect()
        const [x, y] = [old.x - now.x, old.y - now.y]
        if (Math.abs(x) + Math.abs(y) < 1) continue
        el.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { id: 'glass-aside', duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
      }
    if (focus.current) {
      const grip = board.current!.querySelector<HTMLElement>(`[data-card="${CSS.escape(focus.current)}"] .glass-kanban-grip`)
      focus.current = null
      grip?.focus({ preventScroll: true })
      grip?.closest('[data-card]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  })

  const nameOf = (place: Place, id: string) => `${columns[place.column].title}, ${place.index + 1} of ${others(place.column, id).length + 1}`
  const titleOf = (id: string) => columns.flatMap((c) => c.cards).find((c) => c.id === id)?.title ?? ''
  const drop = () => {
    const now = live.current
    if (!now) return
    const moving = columns.flatMap((c) => c.cards).find((c) => c.id === now.id)
    change(null)
    if (!moving) return
    setNews(`${moving.title}: dropped in ${nameOf(now.over, now.id)}.`)
    if (same(now.from, now.over)) return
    const next = columns.map((column, i) => {
      const cards = column.cards.filter((c) => c.id !== now.id)
      if (i === now.over.column) cards.splice(now.over.index, 0, moving)
      return cards.length === column.cards.length && cards.every((c, at) => c === column.cards[at]) ? column : { ...column, cards }
    })
    onChange(next, { card: now.id, from: columns[now.from.column].id, to: columns[now.over.column].id, index: now.over.index })
  }
  const putBack = () => {
    const now = live.current
    if (!now) return
    change(null)
    setNews(`${titleOf(now.id)}: back in ${nameOf(now.from, now.id)}.`)
  }
  const moveTo = (over: Place) => {
    const now = live.current!
    if (same(now.over, over)) return
    if (!now.held) {
      focus.current = now.id
      setNews(nameOf(over, now.id))
    }
    change({ ...now, over })
  }
  const lift = (id: string, by: Partial<Lifted>) => {
    const column = columns.findIndex((c) => c.cards.some((k) => k.id === id))
    const from = { column, index: columns[column].cards.findIndex((k) => k.id === id) }
    change({ id, from, over: from, held: false, width: 0, height: 0, x: 0, y: 0, ...by })
  }

  /* By hand */

  const placeUnder = (): Place => {
    const now = live.current!
    const box = ghost.current!.getBoundingClientRect()
    const middle = box.x + box.width / 2
    const lists = [...board.current!.querySelectorAll<HTMLElement>('.glass-kanban-list')]
    const away = lists.map((list) => {
      const at = list.getBoundingClientRect()
      return Math.max(at.x - middle, middle - at.right, 0)
    })
    const column = away.indexOf(Math.min(...away))
    const list = lists[column]
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0
    const top = box.y - list.getBoundingClientRect().y + list.scrollTop
    // Where the cards would be without the gap, whatever they are doing on the way there.
    let room = 0
    let index = 0
    for (const el of list.children as Iterable<HTMLElement>) {
      if (el.hasAttribute('data-away')) continue
      if (el.hasAttribute('data-slot')) room = el.offsetHeight + gap
      else if (el.offsetTop - room + el.offsetHeight / 2 < top) index++
    }
    return { column, index: Math.min(index, others(column, now.id).length) }
  }
  const follow = () => {
    const p = pointer.current
    const el = ghost.current
    if (!el) return
    const home = root.current!.getBoundingClientRect()
    el.style.translate = `${snap(p.x - p.gripX - home.x)}px ${snap(p.y - p.gripY - home.y)}px`
    schedule()
    moveTo(placeUnder())
  }
  /** Near an edge the column, the board and the page scroll on. */
  const scrollOn = () => {
    const p = pointer.current
    const speed = (at: number, low: number, high: number) => (at < low + EDGE ? Math.max(-1, (at - low - EDGE) / EDGE) : at > high - EDGE ? Math.min(1, (at - high + EDGE) / EDGE) : 0) * 14
    const sides = board.current!
    const wide = sides.getBoundingClientRect()
    const left = sides.scrollLeft
    if (sides.scrollWidth > sides.clientWidth + 1) sides.scrollLeft += speed(p.x, Math.max(0, wide.x), Math.min(innerWidth, wide.right))
    const list = sides.querySelectorAll<HTMLElement>('.glass-kanban-list')[live.current!.over.column]
    const tall = list.getBoundingClientRect()
    const top = list.scrollTop
    if (list.scrollHeight > list.clientHeight + 1) list.scrollTop += speed(p.y, Math.max(0, tall.y), Math.min(innerHeight, tall.bottom))
    const y = scrollY
    if (list.scrollTop === top) scrollBy({ top: speed(p.y, 0, innerHeight), behavior: 'instant' })
    return sides.scrollLeft !== left || list.scrollTop !== top || scrollY !== y
  }
  const latest = useRef({ follow, scrollOn, putBack, drop })
  latest.current = { follow, scrollOn, putBack, drop }

  const held = !!lifted?.held
  useLayoutEffect(() => {
    if (!held) return
    const p = pointer.current
    latest.current.follow()
    const step = () => {
      if (latest.current.scrollOn()) latest.current.follow()
      p.frame = requestAnimationFrame(step)
    }
    p.frame = requestAnimationFrame(step)
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      press.current = null
      latest.current.putBack()
    }
    addEventListener('keydown', onKey)
    // Safari would select the text that the card passes over.
    const none = (e: Event) => e.preventDefault()
    document.addEventListener('selectstart', none)
    return () => {
      if (board.current) board.current.style.minHeight = ''
      cancelAnimationFrame(p.frame)
      document.removeEventListener('selectstart', none)
      removeEventListener('keydown', onKey)
    }
  }, [held])
  useEffect(() => {
    // Once a finger has lifted a card, the page must not scroll under it.
    const el = root.current!
    const hold = (e: TouchEvent) => live.current?.held && e.cancelable && e.preventDefault()
    el.addEventListener('touchmove', hold, { passive: false })
    return () => {
      el.removeEventListener('touchmove', hold)
      clearTimeout(press.current?.timer)
    }
  }, [])

  const liftByHand = () => {
    const by = press.current!
    dragged.current = true
    clearTimeout(by.timer)
    const at = by.card.getBoundingClientRect()
    const home = root.current!.getBoundingClientRect()
    // The board does not shrink under the hand when a tall card leaves its column.
    board.current!.style.minHeight = `${board.current!.offsetHeight}px`
    Object.assign(pointer.current, { gripX: by.x - at.x, gripY: by.y - at.y })
    root.current!.setPointerCapture(by.pointer)
    if (by.touch) navigator.vibrate?.(8)
    lift(by.id, { held: true, width: at.width, height: at.height, x: snap(at.x - home.x), y: snap(at.y - home.y) })
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false
    const target = e.target as Element
    const on = target.closest<HTMLElement>('[data-card]')
    if (e.button !== 0 || !on || press.current || live.current || target.closest('a, input, select, textarea, button:not(.glass-kanban-grip)')) return
    const touch = e.pointerType === 'touch'
    Object.assign(pointer.current, { x: e.clientX, y: e.clientY })
    // A finger may want to scroll: it lifts a card by resting on it.
    press.current = { id: on.dataset.card!, pointer: e.pointerId, card: on, x: e.clientX, y: e.clientY, touch, timer: touch ? window.setTimeout(liftByHand, LONG_PRESS) : 0 }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const by = press.current
    if (by?.pointer !== e.pointerId) return
    Object.assign(pointer.current, { x: e.clientX, y: e.clientY })
    if (live.current?.held) return follow()
    if (Math.hypot(e.clientX - by.x, e.clientY - by.y) < (by.touch ? 10 : 4)) return
    if (!by.touch) return liftByHand()
    clearTimeout(by.timer)
    press.current = null
  }
  const letGo = (e: PointerEvent<HTMLDivElement>, back: boolean) => {
    const by = press.current
    if (by?.pointer !== e.pointerId) return
    clearTimeout(by.timer)
    press.current = null
    if (!live.current?.held || landing.current) return
    if (back) return putBack()
    // The card glides into its place, and then it is there.
    const el = ghost.current!
    const to = board.current!.querySelector('[data-slot]')!.getBoundingClientRect()
    const at = el.getBoundingClientRect()
    if (still() || Math.hypot(to.x - at.x, to.y - at.y) < 2) return drop()
    landing.current = true
    cancelAnimationFrame(pointer.current.frame)
    const home = root.current!.getBoundingClientRect()
    const start = performance.now()
    const step = (now: number) => {
      if (!live.current || !ghost.current) return void (landing.current = false)
      const t = Math.min(1, Math.max(0, (now - start) / 180))
      const eased = 1 - (1 - t) ** 3
      el.style.translate = `${at.x + (to.x - at.x) * eased - home.x}px ${at.y + (to.y - at.y) * eased - home.y}px`
      schedule()
      if (t < 1) return void requestAnimationFrame(step)
      landing.current = false
      latest.current.drop()
    }
    requestAnimationFrame(step)
  }

  /* With the keys, or by pressing the handle and then a place */

  const onGrip = (id: string) => {
    if (live.current) {
      focus.current = live.current.id
      return drop()
    }
    focus.current = id
    lift(id, {})
    setNews(`${titleOf(id)}: lifted. Arrow keys move it, Enter drops it, Escape puts it back.`)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const now = live.current
    if (!now || now.held) return
    const { column, index } = now.over
    const beside = (by: number) => {
      const to = column + by
      return columns[to] ? { column: to, index: Math.min(index, others(to, now.id).length) } : now.over
    }
    const keys: Record<string, () => Place> = {
      ArrowUp: () => ({ column, index: Math.max(0, index - 1) }),
      ArrowDown: () => ({ column, index: Math.min(others(column, now.id).length, index + 1) }),
      ArrowLeft: () => beside(-1),
      ArrowRight: () => beside(1),
      Home: () => ({ column, index: 0 }),
      End: () => ({ column, index: others(column, now.id).length }),
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      focus.current = now.id
      return putBack()
    }
    if (!keys[e.key]) return
    e.preventDefault()
    moveTo(keys[e.key]())
  }
  // Pressed elsewhere on the page, a card lifted with the keys goes back.
  const byKeys = !!lifted && !lifted.held
  useEffect(() => {
    if (!byKeys) return
    const out = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && latest.current.putBack()
    addEventListener('pointerdown', out)
    return () => removeEventListener('pointerdown', out)
  }, [byKeys])

  const face = (c: Card) =>
    children?.(c) ?? (
      <>
        <strong>{c.title}</strong>
        {c.detail && <span>{c.detail}</span>}
      </>
    )
  const grip = (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
      {[3.5, 8, 12.5].flatMap((y) => [5.5, 10.5].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.3" />))}
    </svg>
  )
  const item = (c: Card, away = false) => {
    const up = lifted?.id === c.id && !away
    return (
      <li key={c.id} ref={up ? setSlot : undefined} className="glass-kanban-card" data-card={c.id} data-away={away ? '' : undefined} data-lens-on={up ? '' : undefined}>
        <div>{face(c)}</div>
        <button type="button" className="glass-kanban-grip" aria-label={`Move ${c.title}`} aria-pressed={up} aria-describedby={help} onClick={(e) => (e.detail === 0 || !dragged.current) && onGrip(c.id)}>
          {grip}
        </button>
      </li>
    )
  }
  const holdSlot = useCallback((el: HTMLLIElement | null) => setSlot(el), [])

  return (
    <div ref={root} role="group" aria-label={label} className={`glass-kanban ${className}`} style={style} data-lifted={lifted ? (lifted.held ? 'hand' : 'keys') : undefined} onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={(e) => letGo(e, false)} onPointerCancel={(e) => letGo(e, true)} onLostPointerCapture={(e) => letGo(e, true)} onContextMenu={(e) => press.current?.touch && e.preventDefault()}>
      <div ref={board} className="glass-kanban-board">
        {columns.map((column, i) => {
          const here = lifted?.over.column === i
          const list = lifted ? others(i, lifted.id).map((c) => item(c)) : column.cards.map((c) => item(c))
          if (here && card) list.splice(lifted.over.index, 0, lifted.held ? <li key="glass-slot" ref={holdSlot} data-slot="" data-lens-on="" aria-hidden="true" style={{ height: lifted.height }} /> : item(card))
          // The card that was lifted stays where it was, out of sight: a finger holds on to it.
          if (lifted?.held && lifted.from.column === i && card) list.push(item(card, true))
          return (
            <GlassPane key={column.id} {...glass} as="section" radius={22} lensRadius={14} aria-label={column.title} className="glass-kanban-column" lensOn={here ? slot : null}>
              <header>
                <h3>{column.title}</h3>
                {lifted && !lifted.held && !here ? (
                  <button type="button" className="glass-kanban-here" aria-label={`Move it to ${column.title}`} onClick={() => moveTo({ column: i, index: others(i, lifted.id).length })}>
                    Here
                  </button>
                ) : (
                  <span aria-label={`${column.cards.length} cards`} role="img">
                    {column.cards.length + (lifted ? Number(here) - Number(lifted.from.column === i) : 0)}
                  </span>
                )}
              </header>
              <ul className="glass-kanban-list" role="list">
                {list}
              </ul>
            </GlassPane>
          )
        })}
      </div>
      {lifted?.held && card && (
        <GlassPane {...glass} plain={glass.plain || onStage} ref={ghost} radius={14} aria-hidden="true" className="glass-kanban-card glass-kanban-ghost" style={{ width: lifted.width, height: lifted.height, translate: `${lifted.x}px ${lifted.y}px` }}>
          <div>{face(card)}</div>
          <span className="glass-kanban-grip">{grip}</span>
        </GlassPane>
      )}
      <span id={help} hidden>
        Press to lift the card, then use the arrow keys.
      </span>
      <span role="status" className="glass-unseen">
        {news}
      </span>
    </div>
  )
}
