'use client'

import { useId, type ReactNode } from 'react'

export type GlassCheckboxProps = { label: ReactNode; /** A second line. */ detail?: ReactNode; checked: boolean; onChange: (checked: boolean) => void; /** Some of what it stands for is on. */ mixed?: boolean; name?: string; value?: string; disabled?: boolean; className?: string }

/** One thing to agree to or to pick, for use inside a pane. */
export function GlassCheckbox({ label, detail, checked, onChange, mixed = false, className = '', ...input }: GlassCheckboxProps) {
  const id = useId()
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
        aria-describedby={detail ? `${id}-detail` : undefined}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span id={`${id}-label`}>{label}</span>
      {detail && <small id={`${id}-detail`}>{detail}</small>}
    </label>
  )
}
