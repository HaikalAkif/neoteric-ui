'use client'

import { useId, useRef, useState } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCodeProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: string
  onChange: (value: string) => void
  /** How many characters it has. 6 by default. */
  length?: number
  /** Runs when the last one is in. */
  onComplete?: (value: string) => void
  /** Takes letters too, and makes them large. */
  letters?: boolean
  hint?: string
  error?: string
  name?: string
  disabled?: boolean
}

/** A code from a message. It is one field, so pasting and filling in by the phone work; the lens is the cursor. */
export function GlassCode({ label, value, onChange, length = 6, onComplete, letters, hint, error, name, disabled, className = '', ...glass }: GlassCodeProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [cell, setCell] = useState<HTMLElement | null>(null)
  const at = Math.min(value.length, length - 1)
  const note = error || hint
  // Always written at the end: the cells show no other place.
  const toEnd = () => input.current?.setSelectionRange(value.length, value.length)
  return (
    <GlassPane radius={22} lensRadius={12} {...glass} className={`glass-code ${className}`} data-error={error ? '' : undefined} lensOn={focused ? cell : null}>
      <label htmlFor={id}>{label}</label>
      <div className="glass-code-cells">
        {Array.from({ length }, (_, i) => (
          <span key={i} ref={i === at ? setCell : undefined} data-lens-on={focused && i === at ? '' : undefined} data-half={length % 2 === 0 && length > 4 && i === length / 2 ? '' : undefined} aria-hidden="true">
            {value[i] ?? (focused && i === at ? <i /> : '')}
          </span>
        ))}
        <input
          ref={input}
          id={id}
          name={name}
          value={value}
          disabled={disabled}
          inputMode={letters ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          autoCapitalize={letters ? 'characters' : undefined}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          onFocus={() => {
            setFocused(true)
            toEnd()
          }}
          onBlur={() => setFocused(false)}
          onSelect={toEnd}
          onChange={(e) => {
            const next = (letters ? e.target.value.replace(/[^a-z0-9]/gi, '').toUpperCase() : e.target.value.replace(/\D/g, '')).slice(0, length)
            if (next === value) return
            onChange(next)
            if (next.length === length) onComplete?.(next)
          }}
        />
      </div>
      <span id={`${id}-note`} className="glass-field-note" aria-live="polite" hidden={!note}>
        {note}
      </span>
    </GlassPane>
  )
}
