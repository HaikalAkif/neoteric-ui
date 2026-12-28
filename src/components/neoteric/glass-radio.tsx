'use client'

import { useId, type ReactNode } from 'react'

export type GlassRadioOption = { value: string; label: ReactNode; detail?: ReactNode; disabled?: boolean }
export type GlassRadioProps = { label: ReactNode; options: GlassRadioOption[]; value: string | null; onChange: (value: string) => void; /** Sends the value with a form. */ name?: string; disabled?: boolean; className?: string }

/** One choice out of a few, all of them in sight. For use inside a pane. */
export function GlassRadio({ label, options, value, onChange, name, disabled, className = '' }: GlassRadioProps) {
  const id = useId()
  return (
    <fieldset className={`glass-radio ${className}`} disabled={disabled}>
      <legend>{label}</legend>
      {options.map((o, i) => (
        <label key={o.value} className="glass-check">
          <input type="radio" name={name ?? id} value={o.value} checked={o.value === value} disabled={o.disabled} aria-labelledby={`${id}-${i}`} aria-describedby={o.detail ? `${id}-${i}-detail` : undefined} onChange={() => onChange(o.value)} />
          <span id={`${id}-${i}`}>{o.label}</span>
          {o.detail && <small id={`${id}-${i}-detail`}>{o.detail}</small>}
        </label>
      ))}
    </fieldset>
  )
}
