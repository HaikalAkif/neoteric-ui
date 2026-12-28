'use client'

import { useContext, useId, useState, type ComponentProps } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassTextareaProps = ComponentProps<'textarea'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
    label: string
    /** A line of help under the text. */
    hint?: string
    /** What is wrong. It takes the place of the hint. */
    error?: string
  }

/** Several lines of text. It grows with what is written, and counts when there is a `maxLength`. */
export function GlassTextarea({ label, hint, error, look, appearance, plain, className = '', style, id, rows = 3, onChange, ...rest }: GlassTextareaProps) {
  const inside = useContext(InPane)
  const made = useId()
  const own = id ?? made
  const note = error || hint
  const [typed, setTyped] = useState(String(rest.defaultValue ?? ''))
  const length = String(rest.value ?? typed).length
  const field = (
    <>
      <label htmlFor={own}>{label}</label>
      {rest.maxLength !== undefined && (
        <span className="glass-field-count" aria-hidden="true">
          {length} / {rest.maxLength}
        </span>
      )}
      <textarea
        {...rest}
        id={own}
        rows={rows}
        style={{ minHeight: rows * 24 }}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${own}-note` : undefined}
        onChange={(e) => {
          setTyped(e.target.value)
          onChange?.(e)
        }}
      />
      <span id={`${own}-note`} className="glass-field-note" aria-live="polite" hidden={!note}>
        {note}
      </span>
    </>
  )
  const names = `glass-field ${className}`
  if (inside)
    return (
      <div className={names} data-error={error ? '' : undefined} style={style}>
        {field}
      </div>
    )
  return (
    <GlassPane radius={18} {...{ look, appearance, plain, style }} className={names} data-error={error ? '' : undefined}>
      {field}
    </GlassPane>
  )
}
