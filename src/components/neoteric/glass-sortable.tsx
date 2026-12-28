'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useLift } from './use-lift'

export type GlassSortableItem = { id: string; title: string; detail?: ReactNode }
export type GlassSortableProps<Item extends GlassSortableItem> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  items: Item[]
  onChange: (items: Item[]) => void
  /** What a row shows, in place of its title and detail. */
  children?: (item: Item) => ReactNode
}

type Lifted = { id: string; from: number; over: number; byHand: boolean }
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Rows to put in order. The lens carries the lifted one, and the others make room. */
export function GlassSortable<Item extends GlassSortableItem>({ label, items, onChange, children, className = '', ...glass }: GlassSortableProps<Item>) {
  const list = useRef<HTMLUListElement>(null)
  const help = useId()
  const [lifted, setLifted] = useState<Lifted | null>(null)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const [news, setNews] = useState('')
  const live = useRef<Lifted | null>(null)
  /** Where the rows are at rest, and how far the hand has gone from where it took hold. */
  const m = useRef({ tops: [] as number[], heights: [] as number[], gap: 0, fromY: 0, by: 0, landing: 0, focus: '' }).current
  useEffect(() => () => clearTimeout(m.landing), [])

  const rows = () => [...list.current!.children] as HTMLElement[]
  const change = (next: Lifted | null) => {
    live.current = next
    setLifted(next)
  }
  const spot = (row: number) => {
    // The top of a row once the lifted one has moved to `row`.
    const { from } = live.current!
    return row > from ? m.tops[row] + m.heights[row] - m.heights[from] : m.tops[row]
  }
  const arrange = () => {
    const now = live.current
    rows().forEach((el, i) => {
      if (!now) return void (el.style.translate = '')
      const step = m.heights[now.from] + m.gap
      const y = i === now.from ? (now.byHand ? m.by : spot(now.over) - m.tops[i]) : i > now.from && i <= now.over ? -step : i < now.from && i >= now.over ? step : 0
      el.style.translate = `0 ${y}px`
    })
    if (now?.byHand) schedule()
    else follow(240)
  }
  const lift = (id: string, byHand: boolean) => {
    const from = items.findIndex((item) => item.id === id)
    const all = rows()
    m.tops = all.map((el) => el.offsetTop)
    m.heights = all.map((el) => el.offsetHeight)
    m.gap = all.length > 1 ? m.tops[1] - m.tops[0] - m.heights[0] : 0
    m.by = 0
    setOn(all[from])
    change({ id, from, over: from, byHand })
  }
  const say = (row: number) => `${row + 1} of ${items.length}`
  const finish = () => {
    const now = live.current
    if (!now) return
    const moved = items[now.from]
    m.focus = now.byHand ? '' : now.id
    change(null)
    if (!moved || now.over === now.from) return
    const next = items.filter((_, i) => i !== now.from)
    next.splice(now.over, 0, moved)
    setNews(`${moved.title}: dropped, ${say(now.over)}.`)
    onChange(next)
  }
  /** The row glides into its place first, and the order changes when it is there. */
  const land = (over: number) => {
    const now = live.current
    if (!now) return
    change({ ...now, over, byHand: false })
    clearTimeout(m.landing)
    m.landing = window.setTimeout(finish, still() ? 0 : 190)
  }
  const moveTo = (over: number) => {
    const now = live.current!
    const to = Math.min(items.length - 1, Math.max(0, over))
    if (to === now.over) return
    change({ ...now, over: to })
    if (!now.byHand) setNews(say(to))
  }

  useLayoutEffect(arrange, [lifted])
  useLayoutEffect(() => {
    if (!m.focus || live.current) return
    list.current!.querySelector<HTMLElement>(`[data-row="${CSS.escape(m.focus)}"] .glass-kanban-grip`)?.focus()
    m.focus = ''
  })

  const { handlers, dragged } = useLift(list, {
    pick: (target) => (live.current || target.closest('a, input, select, textarea, button:not(.glass-kanban-grip)') ? null : target.closest<HTMLElement>('[data-row]')),
    onLift(element, at) {
      lift(element.dataset.row!, true)
      m.fromY = at.y
    },
    onMove(at) {
      const now = live.current!
      m.by = at.y - m.fromY
      const top = m.tops[now.from] + m.by
      const bottom = top + m.heights[now.from]
      let over = now.from
      m.tops.forEach((t, i) => {
        const middle = t + m.heights[i] / 2
        if (i > now.from && bottom > middle) over = Math.max(over, i)
        if (i < now.from && top < middle) over = Math.min(over, i)
      })
      moveTo(over)
      arrange()
    },
    onDrop: () => land(live.current!.over),
    onCancel: () => land(live.current!.from),
  })

  const onGrip = (e: MouseEvent, id: string) => {
    if (e.detail !== 0 && dragged.current) return
    e.stopPropagation()
    if (live.current) return finish()
    lift(id, false)
    setNews(`${items.find((item) => item.id === id)?.title}: lifted. Arrow keys move it, Enter drops it, Escape puts it back.`)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const now = live.current
    if (!now || now.byHand) return
    const to = { ArrowUp: now.over - 1, ArrowDown: now.over + 1, Home: 0, End: items.length - 1, Escape: now.from }[e.key]
    if (to === undefined) return
    e.preventDefault()
    e.stopPropagation()
    moveTo(to)
    if (e.key !== 'Escape') return
    finish()
    setNews(`Back at ${say(now.from)}.`)
  }
  return (
    <GlassPane radius={22} lensRadius={14} {...glass} role="group" aria-label={label} className={`glass-sortable ${className}`} lensOn={lifted ? on : null} onKeyDown={onKeyDown}>
      <ul ref={list} role="list" data-lifted={lifted ? (lifted.byHand ? 'hand' : 'keys') : undefined} {...handlers}>
        {items.map((item, i) => (
          <li
            key={item.id}
            data-row={item.id}
            data-lens-on={lifted?.id === item.id ? '' : undefined}
            onClick={() => {
              // With a row lifted by its handle, a press on another row sends it there.
              if (live.current && !live.current.byHand && !dragged.current) moveTo(i)
            }}
          >
            <button type="button" className="glass-kanban-grip" aria-label={`Move ${item.title}`} aria-pressed={lifted?.id === item.id} aria-describedby={help} onClick={(e) => onGrip(e, item.id)}>
              <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                {[3.5, 8, 12.5].flatMap((y) => [5.5, 10.5].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.3" />))}
              </svg>
            </button>
            <div>
              {children?.(item) ?? (
                <>
                  <strong>{item.title}</strong>
                  {item.detail && <span>{item.detail}</span>}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      <span id={help} hidden>
        Press to lift the row, then use the arrow keys.
      </span>
      <span role="status" className="glass-unseen">
        {news}
      </span>
    </GlassPane>
  )
}
