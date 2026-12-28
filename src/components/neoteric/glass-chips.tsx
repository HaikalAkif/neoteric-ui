'use client'

import { useContext, useLayoutEffect, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassChip = { value: string; label: string; icon?: ReactNode; disabled?: boolean }
export type GlassChipsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  options: GlassChip[]
  value: string[]
  onChange: (value: string[]) => void
  /** Only one at a time. */
  single?: boolean
}

/** Short words to turn on and off, for example to narrow a list. */
export function GlassChips({ label, options, value, onChange, single, className = '', style, ...glass }: GlassChipsProps) {
  const inside = useContext(InPane)
  // A chosen one gets a mark, which moves those after it.
  const chosen = value.join('\n')
  useLayoutEffect(() => follow(260), [chosen])
  return (
    <div role="group" aria-label={label} className={`glass-chips ${className}`} style={style}>
      {options.map((o) => {
        const on = value.includes(o.value)
        const props = {
          type: 'button',
          disabled: o.disabled,
          'aria-pressed': on,
          className: 'glass-chip',
          onClick: () => onChange(on ? value.filter((v) => v !== o.value) : single ? [o.value] : [...value, o.value]),
          children: (
            <span>
              <span className="glass-chip-mark" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 8.5 3.5 3.5L13 5" />
                </svg>
              </span>
              {o.icon}
              {o.label}
            </span>
          ),
        } as const
        return inside ? <button key={o.value} {...props} /> : <GlassPane key={o.value} radius={18} {...glass} {...(props as object)} as="button" className={props.className} />
      })}
    </div>
  )
}
