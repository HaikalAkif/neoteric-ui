'use client'

import { useContext, useId, type ComponentProps, type MouseEvent, type ReactNode } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassInputProps = ComponentProps<'input'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
    label: string
    /** A line of help under the text. */
    hint?: string
    /** What is wrong. It takes the place of the hint. */
    error?: string
    /** Before the text, such as a currency. */
    start?: ReactNode
    /** At the end of the field, such as a button. */
    end?: ReactNode
    /** Under the text and the hint. */
    below?: ReactNode
  }

/** A line of text to fill in. By itself it is glass; inside a pane it is an outline on that pane's glass. */
export function GlassInput({ label, hint, error, start, end, below, look, appearance, plain, className = '', style, id, ...rest }: GlassInputProps) {
  const inside = useContext(InPane)
  const made = useId()
  const own = id ?? made
  const note = error || hint
  const field = (
    <>
      <label htmlFor={own}>{label}</label>
      {start && <span className="glass-field-start">{start}</span>}
      <input {...rest} id={own} aria-invalid={error ? true : undefined} aria-describedby={note ? `${own}-note` : undefined} />
      <span id={`${own}-note`} className="glass-field-note" aria-live="polite" hidden={!note}>
        {note}
      </span>
      {end && <span className="glass-field-end">{end}</span>}
      {below && <div className="glass-field-below">{below}</div>}
    </>
  )
  const names = `glass-field ${className}`
  // The whole field is a place to press, also the lines around the text.
  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (!(e.target as Element).closest('input, button, a, label')) e.currentTarget.querySelector('input')!.focus()
  }
  if (inside)
    return (
      <div className={names} data-error={error ? '' : undefined} style={style} onClick={onClick}>
        {field}
      </div>
    )
  return (
    <GlassPane radius={18} {...{ look, appearance, plain, style }} className={names} data-error={error ? '' : undefined} onClick={onClick}>
      {field}
    </GlassPane>
  )
}
