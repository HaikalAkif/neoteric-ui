'use client'

import { useId, type ReactNode } from 'react'

export type GlassCheckboxProps = { label: ReactNode; /** A second line. */ detail?: ReactNode; /** What is wrong. It takes the place of the second line. */ error?: string; checked: boolean; onChange: (checked: boolean) => void; /** Some of what it stands for is on. */ mixed?: boolean; name?: string; value?: string; disabled?: boolean; className?: string }

/** One thing to agree to or to pick, for use inside a pane. */
export function GlassCheckbox({ label, detail, error, checked, onChange, mixed = false, className = '', ...input }: GlassCheckboxProps) {
  const id = useId()
  const note = error || detail
  return (
    <label className={`glass-check ${className}`}>
      <input
        {...input}
        ref={(el) => {
          if (el) el.indeterminate = mixed
        }}
        type="checkbox"
        checked={checked}
        aria-labelledby={`${id}-label`}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-detail` : undefined}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span id={`${id}-label`}>{label}</span>
      {note && (
        <small id={`${id}-detail`} data-error={error ? '' : undefined}>
          {note}
        </small>
      )}
    </label>
  )
}
