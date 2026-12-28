'use client'

import type { ReactNode } from 'react'

/** Turns one thing on or off at once, for use inside a pane. */
export function GlassSwitch({ label, checked, onChange, className = '', disabled }: { label: ReactNode; checked: boolean; onChange: (checked: boolean) => void; className?: string; disabled?: boolean }) {
  return (
    <label className={`glass-switch ${className}`}>
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}
