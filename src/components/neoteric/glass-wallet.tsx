'use client'

import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassWalletCard = { id: string; title: string; /** At the other end of its top line. */ mark?: ReactNode; /** Colours the glass. Six digits, such as `#1f6f8b`. */ color?: string }
export type GlassWalletProps<Card extends GlassWalletCard> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  cards: Card[]
  /** What a card shows under its title. */
  children: (card: Card) => ReactNode
  /** Height of a card, CSS px. */
  height?: number
  /** Runs when a card is taken out, and with null when it goes back. */
  onOpen?: (card: Card | null) => void
}

const TITLE = 60
const PILE = 14

/** Cards that lie over each other with their titles in sight. A press takes one out. */
export function GlassWallet<Card extends GlassWalletCard>({ label, cards, children, height = 200, onOpen, className = '', style, ...glass }: GlassWalletProps<Card>) {
  const id = useId()
  const [out, setOut] = useState<string | null>(null)
  const chosen = cards.findIndex((card) => card.id === out)
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) return void (first.current = false)
    follow(620)
  }, [out])
  const take = (card: Card | null) => {
    setOut(card?.id ?? null)
    onOpen?.(card)
  }
  const rest = Math.max(0, cards.length - 1)
  // Taken out, a card stands on top, and the others lie close together under it.
  const tall = Math.max(rest * TITLE + height, height + 16 + (rest - 1) * PILE + TITLE)
  let under = 0
  return (
    <ul
      role="list"
      aria-label={label}
      className={`glass-wallet ${className}`}
      data-out={chosen >= 0 ? '' : undefined}
      style={{ height: tall, ...style }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || chosen < 0) return
        e.stopPropagation()
        take(null)
      }}
    >
      {cards.map((card, i) => {
        const on = i === chosen
        const y = chosen < 0 ? i * TITLE : on ? 0 : height + 16 + under++ * PILE
        return (
          <li key={card.id} data-on={on ? '' : undefined} data-last={chosen < 0 && i === rest ? '' : undefined} style={{ height, zIndex: i, translate: `0 ${y}px` } as CSSProperties}>
            <Leaf glass={glass} color={card.color}>
              <button type="button" aria-expanded={on} aria-controls={`${id}-${i}`} onClick={(e) => take(on || (chosen >= 0 && e.detail) ? null : card)}>
                <strong>{card.title}</strong>
                {card.mark && <span>{card.mark}</span>}
              </button>
              <div id={`${id}-${i}`} inert={!on}>
                {children(card)}
              </div>
            </Leaf>
          </li>
        )
      })}
    </ul>
  )
}

const bright = ([r, g, b]: [number, number, number]) => 0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * b ** 2.2

function Leaf({ glass, color, children }: { glass: Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'>; color?: string; children: ReactNode }) {
  const optics = useMemo(() => {
    const n = color?.match(/^#([\da-f]{6})$/i) && parseInt(color.slice(1), 16)
    if (typeof n !== 'number') return
    const tint = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as [number, number, number]
    return { tint, tintAlpha: 0.8 }
  }, [color])
  return (
    // A dark card has light words and a light one dark words, whatever the theme is.
    <GlassPane radius={22} {...glass} appearance={optics ? (bright(optics.tint) > 0.32 ? 'light' : 'dark') : glass.appearance} optics={optics} className="glass-wallet-card">
      {children}
    </GlassPane>
  )
}
