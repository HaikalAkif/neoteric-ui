'use client'

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { schedule } from './engine/renderer'
import { GlassButton } from './glass-button'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassDeckCard = { id: string; title: string }
export type GlassDeckProps<Card extends GlassDeckCard> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  label: string
  cards: Card[]
  /** What a card shows. */
  children: (card: Card) => ReactNode
  onDecide: (card: Card, side: 'left' | 'right') => void
  /** Runs when the last decision is taken back. */
  onUndo?: (card: Card) => void
  /** What the two sides mean. */
  left?: string
  right?: string
  /** Shown when all cards are gone. */
  empty?: ReactNode
  className?: string
  style?: CSSProperties
}

const FAR = 110
const FAST = 0.55
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A pile of cards to decide on. A card goes where it is thrown, and can be called back. */
export function GlassDeck<Card extends GlassDeckCard>({ label, cards, children, onDecide, onUndo, left = 'Skip', right = 'Keep', empty = 'No more cards', className = '', style, ...glass }: GlassDeckProps<Card>) {
  const [gone, setGone] = useState<('left' | 'right')[]>([])
  const [news, setNews] = useState('')
  const top = useRef<HTMLLIElement>(null)
  const grip = useRef<{ id: number; x: number; y: number; moved: boolean; trail: { t: number; x: number }[] } | null>(null)
  const m = useRef({ leaving: 0, back: null as 'left' | 'right' | null }).current
  useEffect(
    () => () => {
      clearTimeout(m.leaving)
      m.leaving = 0
    },
    [],
  )
  const at = gone.length
  const card = cards[at]
  const name = { left, right }

  const place = (x: number, y: number, ms = 0) => {
    const el = top.current
    if (!el) return
    el.style.transition = ms ? `translate ${ms}ms cubic-bezier(0.2, 0.8, 0.3, 1)` : 'none'
    el.style.translate = `${x}px ${y}px`
    el.style.setProperty('--left', String(Math.min(1, Math.max(0, -x / FAR))))
    el.style.setProperty('--right', String(Math.min(1, Math.max(0, x / FAR))))
    if (ms) follow(ms + 60)
    else schedule()
  }
  const decide = (side: 'left' | 'right', y = 0) => {
    if (m.leaving || !card) return
    const way = side === 'left' ? -1 : 1
    if (!still()) place(way * (innerWidth / 2 + 260), y * 2, 320)
    m.leaving = window.setTimeout(
      () => {
        m.leaving = 0
        setGone((all) => [...all, side])
        setNews(`${card.title}: ${name[side]}. ${cards.length - at - 1} left.`)
        onDecide(card, side)
      },
      still() ? 0 : 240,
    )
  }
  const undo = () => {
    if (m.leaving || !at) return
    m.back = gone[at - 1]
    setGone(gone.slice(0, -1))
    setNews(`${cards[at - 1].title} is back.`)
    onUndo?.(cards[at - 1])
  }
  // The next card moves up, and one that is called back comes from the side it went to.
  useLayoutEffect(() => {
    const from = m.back
    m.back = null
    if (from && !still()) {
      place((from === 'left' ? -1 : 1) * (innerWidth / 2 + 260), 0)
      top.current?.getBoundingClientRect()
      place(0, 0, 340)
    } else follow(340)
  }, [at])

  const pointer = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0 || m.leaving || (e.target as Element).closest('a, button, input')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, trail: [] }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      if (g?.id !== e.pointerId) return
      const x = e.clientX - g.x
      if (!g.moved && Math.abs(x) < 5) return
      g.moved = true
      g.trail = [...g.trail.filter((p) => e.timeStamp - p.t < 90), { t: e.timeStamp, x: e.clientX }]
      place(x, (e.clientY - g.y) * 0.5)
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const g = grip.current
      if (g?.id !== e.pointerId) return
      grip.current = null
      if (!g.moved) return
      const x = e.clientX - g.x
      const first = g.trail[0]
      const speed = first && e.timeStamp > first.t ? (e.clientX - first.x) / (e.timeStamp - first.t) : 0
      const thrown = Math.abs(speed) > FAST && Math.sign(speed) === Math.sign(x)
      if (thrown || Math.abs(x) > FAR) decide(x < 0 ? 'left' : 'right', (e.clientY - g.y) * 0.5)
      else place(0, 0, 280)
    },
    onLostPointerCapture() {
      if (!grip.current) return
      grip.current = null
      place(0, 0, 280)
    },
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    decide(e.key === 'ArrowLeft' ? 'left' : 'right')
  }
  return (
    <div role="group" aria-label={label} className={`glass-deck ${className}`} style={style} onKeyDown={onKeyDown}>
      <ul>
        {cards.slice(at, at + 3).map((c, i) => (
          <li key={c.id} ref={i ? undefined : top} inert={i > 0} style={{ '--depth': i, zIndex: 3 - i } as CSSProperties} {...(i ? {} : pointer)}>
            <GlassPane radius={26} {...glass} className="glass-deck-card">
              {children(c)}
              <b className="glass-deck-side" aria-hidden="true">
                {left}
              </b>
              <b className="glass-deck-side" aria-hidden="true">
                {right}
              </b>
            </GlassPane>
          </li>
        ))}
        {!card && (
          <li className="glass-deck-none">
            <GlassPane radius={26} {...glass} className="glass-deck-card glass-deck-empty">
              {empty}
            </GlassPane>
          </li>
        )}
      </ul>
      <div className="glass-deck-row">
        <GlassButton {...glass} aria-disabled={!card || undefined} onClick={() => decide('left')}>
          {left}
        </GlassButton>
        <GlassButton {...glass} aria-disabled={!at || undefined} aria-label="Undo" onClick={undo}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 4 3.5 7.5 7 11M4 7.5h7.5a4.5 4.5 0 0 1 0 9H8" />
          </svg>
        </GlassButton>
        <GlassButton {...glass} aria-disabled={!card || undefined} onClick={() => decide('right')}>
          {right}
        </GlassButton>
      </div>
      <span role="status" className="glass-unseen">
        {news}
      </span>
    </div>
  )
}
