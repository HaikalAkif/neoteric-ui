'use client'

import { useId, useState, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSegment = { value: string; label: ReactNode; /** For an icon alone: what it means. */ name?: string }
export type GlassSegmentedProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & { label: string; options: GlassSegment[]; value: string; onChange: (value: string) => void }

/** Two to five choices side by side. The lens glides to the chosen one. */
export function GlassSegmented({ label, options, value, onChange, className = '', ...pane }: GlassSegmentedProps) {
  const id = useId()
  const [on, setOn] = useState<HTMLElement | null>(null)
  return (
    <GlassPane radius={18} lensRadius={14} {...pane} role="radiogroup" aria-label={label} className={`glass-segmented ${className}`} lensOn={on}>
      {options.map((o) => (
        <label key={o.value} ref={o.value === value ? setOn : undefined} data-lens-on={o.value === value ? '' : undefined}>
          <input type="radio" className="glass-unseen" name={id} value={o.value} checked={o.value === value} aria-label={o.name} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </GlassPane>
  )
}
