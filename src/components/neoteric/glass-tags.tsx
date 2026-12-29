'use client'

import { useContext, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassTagsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  /** Words that the browser offers while typing. */
  suggestions?: string[]
  /** The most there may be. */
  max?: number
  hint?: string
  error?: string
  /** Sends each of them with a form. */
  name?: string
  disabled?: boolean
}

/** Words to add one by one. Enter or a comma adds one, and Backspace takes the last one away. */
export function GlassTags({ label, value, onChange, placeholder = 'Add one', suggestions, max = Infinity, hint, error, name, disabled, className = '', style, ...glass }: GlassTagsProps) {
  const inside = useContext(InPane)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState('')
  const [again, setAgain] = useState<string | null>(null)
  const [news, setNews] = useState('')
  const [twice, setTwice] = useState<string | null>(null)
  const note = error || (twice ? `${twice} is there already` : hint)
  const full = value.length >= max
  const has = (all: string[], word: string) => all.find((v) => v.toLowerCase() === word.toLowerCase())

  const add = (text: string) => {
    const next = [...value]
    let same: string | null = null
    for (const word of text.split(/[,\n]/).map((w) => w.trim())) {
      if (!word || next.length >= max) continue
      const had = has(next, word)
      if (had) same = had
      else next.push(word)
    }
    setTyped('')
    setAgain(same)
    setTwice(same)
    if (same) setNews(`${same} is there already`)
    if (next.length === value.length) return
    setNews(`${next.slice(value.length).join(', ')} added`)
    onChange(next)
  }
  const remove = (word: string) => {
    onChange(value.filter((v) => v !== word))
    setNews(`${word} removed`)
    input.current?.focus()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter' && typed.trim()) {
      e.preventDefault()
      add(typed)
    }
    if (e.key === 'Backspace' && !typed && value.length && !e.repeat) remove(value.at(-1)!)
  }
  const body = (
    <>
      <label htmlFor={id}>{label}</label>
      {max < Infinity && (
        <span className="glass-field-count">
          {value.length} / {max}
        </span>
      )}
      <div className="glass-tags-row">
        {value.map((word) => (
          <span key={word} className="glass-tag" data-again={again === word ? '' : undefined} onAnimationEnd={() => setAgain(null)}>
            {word}
            <button type="button" aria-label={`Remove ${word}`} disabled={disabled} onClick={() => remove(word)}>
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                <path d="m4 4 8 8m0-8-8 8" />
              </svg>
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          value={typed}
          disabled={disabled}
          readOnly={full}
          placeholder={full ? '' : placeholder}
          list={suggestions && !full ? `${id}-list` : undefined}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          onChange={(e) => {
            setTwice(null)
            const text = e.target.value
            const picked = suggestions?.includes(text) && !(e.nativeEvent as InputEvent).inputType?.startsWith('insertText')
            if (picked || /[,\n]/.test(text)) add(text)
            else setTyped(text)
          }}
          onKeyDown={onKeyDown}
          onBlur={() => typed.trim() && add(typed)}
        />
      </div>
      {suggestions && (
        <datalist id={`${id}-list`}>
          {suggestions
            .filter((word) => !has(value, word))
            .map((word) => (
              <option key={word} value={word} />
            ))}
        </datalist>
      )}
      {name && value.map((word) => <input key={word} type="hidden" name={name} value={word} />)}
      <span id={`${id}-note`} className="glass-field-note" hidden={!note}>
        {note}
      </span>
      <span role="status" className="glass-unseen">
        {news}
      </span>
    </>
  )
  const names = `glass-field glass-tags ${className}`
  // A press beside the words goes on writing.
  const onClick = (e: MouseEvent) => (e.target as Element).closest('button, input, label') || input.current?.focus()
  if (inside)
    return (
      <div className={names} style={style} onClick={onClick} data-error={error ? '' : undefined}>
        {body}
      </div>
    )
  return (
    <GlassPane radius={18} {...glass} className={names} style={style} onClick={onClick} data-error={error ? '' : undefined}>
      {body}
    </GlassPane>
  )
}
