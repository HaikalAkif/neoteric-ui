'use client'

import { useId, useState, type CSSProperties, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassOptionCard = { value: string; label: ReactNode; detail?: ReactNode; /** At the end, such as a price. */ end?: ReactNode; icon?: ReactNode; disabled?: boolean }
export type GlassOptionsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  options: GlassOptionCard[]
  value: string | null
  onChange: (value: string) => void
  /** The narrowest a card may be, CSS px. More of them stand side by side where there is room. */
  width?: number
  /** Sends the value with a form. */
  name?: string
}

/** One choice out of a few that need a line of explanation. The lens moves from card to card. */
export function GlassOptions({ label, options, value, onChange, width = 220, name, className = '', style, ...glass }: GlassOptionsProps) {
  const id = useId()
  const [on, setOn] = useState<HTMLElement | null>(null)
  return (
    <GlassPane radius={26} lensRadius={18} {...glass} role="radiogroup" aria-label={label} className={`glass-options ${className}`} style={{ '--least': `${width}px`, ...style } as CSSProperties} lensOn={on}>
      {options.map((o, i) => (
        <label key={o.value} ref={o.value === value ? setOn : undefined} data-lens-on={o.value === value ? '' : undefined} data-off={o.disabled ? '' : undefined}>
          <input type="radio" name={name ?? id} value={o.value} checked={o.value === value} disabled={o.disabled} aria-labelledby={`${id}-${i}`} aria-describedby={`${id}-${i}-more`} onChange={() => onChange(o.value)} />
          {o.icon && <i aria-hidden="true">{o.icon}</i>}
          <strong id={`${id}-${i}`}>{o.label}</strong>
          <span id={`${id}-${i}-more`}>
            {o.detail && <small>{o.detail}</small>}
            {o.end && <b>{o.end}</b>}
          </span>
        </label>
      ))}
    </GlassPane>
  )
}
