'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'
import { Roll } from './roll'

export type GlassReaction = { id: string; /** What it means, for screen readers. */ label: string; /** An emoji or a small icon. */ sign: ReactNode; /** From everybody else. */ count: number }
export type GlassReactionsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  options: GlassReaction[]
  /** The ids of the visitor's own. */
  value: string[]
  onChange: (value: string[]) => void
}

/** An answer in one press. The sign jumps, throws a few drops, and its number rolls on. */
export function GlassReactions({ label, options, value, onChange, className = '', ...glass }: GlassReactionsProps) {
  const [near, setNear] = useState<HTMLElement | null>(null)
  const [thrown, setThrown] = useState<{ id: string; time: number } | null>(null)
  return (
    <GlassPane radius={26} lensRadius={20} {...glass} role="group" aria-label={label} className={`glass-reactions ${className}`} lensOn={near} onPointerLeave={() => setNear(null)}>
      {options.map(({ id, label: name, sign, count }) => {
        const on = value.includes(id)
        const total = count + (on ? 1 : 0)
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(e.currentTarget)}
            onFocus={(e) => e.target.matches(':focus-visible') && setNear(e.currentTarget)}
            onBlur={() => setNear(null)}
            onClick={() => {
              if (!on) setThrown({ id, time: Date.now() })
              onChange(on ? value.filter((v) => v !== id) : [...value, id])
            }}
          >
            <span className="glass-reactions-sign" data-on={on ? '' : undefined} aria-hidden="true">
              {sign}
              {on && thrown?.id === id && (
                <span key={thrown.time} className="glass-reactions-drops">
                  {Array.from({ length: 7 }, (_, i) => (
                    <i key={i} style={{ '--turn': `${i * 51.4}deg` } as CSSProperties} />
                  ))}
                </span>
              )}
            </span>
            <span className="glass-unseen">{name}, </span>
            <Roll>{String(total)}</Roll>
          </button>
        )
      })}
    </GlassPane>
  )
}
