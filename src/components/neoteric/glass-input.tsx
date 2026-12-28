'use client'

import { useContext, useId, type ComponentProps } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassInputProps = ComponentProps<'input'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
    label: string
    /** A line of help under the text. */
    hint?: string
    /** What is wrong. It takes the place of the hint. */
    error?: string
  }

/** A line of text to fill in. By itself it is glass; inside a pane it is an outline on that pane's glass. */
export function GlassInput({ label, hint, error, look, appearance, plain, className = '', style, id, ...rest }: GlassInputProps) {
  const inside = useContext(InPane)
  const made = useId()
  const own = id ?? made
  const note = error || hint
  const field = (
    <>
      <label htmlFor={own}>{label}</label>
      <input {...rest} id={own} aria-invalid={error ? true : undefined} aria-describedby={note ? `${own}-note` : undefined} />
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
