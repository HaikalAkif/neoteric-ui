'use client'

import { useId, useState, type CSSProperties } from 'react'

export type GlassRatingProps = {
  label: string
  /** 0 while there is none. */
  value: number
  /** Leave it out to only show a value, which may lie between two stars. */
  onChange?: (value: number) => void
  max?: number
  /** What each star means, shown beside them. */
  words?: string[]
  /** Sends the value with a form. */
  name?: string
  disabled?: boolean
  className?: string
}

const STAR = 'M12 2.600 14.900 8.600 21.500 9.500 16.700 14.100 17.900 20.700 12 17.500 6.100 20.700 7.300 14.100 2.500 9.500 9.100 8.600Z'

/** Stars to give. They rise one after the other on the way to the one that is meant. For use inside a pane. */
export function GlassRating({ label, value, onChange, max = 5, words, name, disabled, className = '' }: GlassRatingProps) {
  const id = useId()
  const [near, setNear] = useState(0)
  const shown = near || value
  const star = (i: number) => (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" style={{ '--fill': Math.min(1, Math.max(0, shown - i)), '--i': i } as CSSProperties}>
      <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" />
      <path d={STAR} fill="currentColor" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" data-fill="" />
    </svg>
  )
  const all = Array.from({ length: max }, (_, i) => i)
  if (!onChange)
    return (
      <span role="img" aria-label={`${label}: ${value} of ${max}`} className={`glass-rating ${className}`} data-still="">
        {all.map((i) => (
          <span key={i}>{star(i)}</span>
        ))}
      </span>
    )
  return (
    <fieldset className={`glass-rating ${className}`} disabled={disabled} onPointerLeave={() => setNear(0)}>
      <legend>{label}</legend>
      <div>
        {all.map((i) => (
          <label key={i} data-on={i < shown ? '' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && !disabled && setNear(i + 1)}>
            <input type="radio" className="glass-unseen" name={name ?? id} value={i + 1} checked={value === i + 1} aria-label={words?.[i] ? `${i + 1}, ${words[i]}` : `${i + 1} of ${max}`} onChange={() => onChange(i + 1)} />
            {star(i)}
          </label>
        ))}
        {words && <span aria-hidden="true">{words[shown - 1] ?? ''}</span>}
      </div>
    </fieldset>
  )
}
