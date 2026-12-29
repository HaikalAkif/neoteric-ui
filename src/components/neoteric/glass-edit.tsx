'use client'

import { useLayoutEffect, useRef, useState } from 'react'

export type GlassEditProps = {
  /** What the text is, such as “Name of the trip”. */
  label: string
  value: string
  onChange: (value: string) => void
  /** Shown while there is no text. */
  placeholder?: string
  /** Lets an empty text be kept. */
  empty?: boolean
  maxLength?: number
  className?: string
}

/** Text to change where it stands. It takes the size and the weight of the text around it. For use inside a pane. */
export function GlassEdit({ label, value, onChange, placeholder = 'Write something', empty, maxLength, className = '' }: GlassEditProps) {
  const [text, setText] = useState<string | null>(null)
  const [saved, setSaved] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const back = useRef(false)
  const editing = text !== null
  useLayoutEffect(() => {
    if (editing) {
      input.current!.focus()
      input.current!.select()
    } else if (back.current) button.current!.focus()
    back.current = false
  }, [editing])
  const end = (keep: boolean, focus: boolean) => {
    if (text === null) return
    const next = text.trim()
    back.current = focus
    setText(null)
    if (!keep || next === value || (!next && !empty)) return
    onChange(next)
    setSaved((n) => n + 1)
  }
  return (
    <span className={`glass-edit ${className}`} data-editing={editing ? '' : undefined}>
      {editing ? (
        <span className="glass-edit-room" data-text={text || placeholder}>
          <input
            ref={input}
            value={text}
            aria-label={label}
            placeholder={placeholder}
            maxLength={maxLength}
            size={1}
            autoComplete="off"
            onChange={(e) => setText(e.target.value)}
            onBlur={() => end(true, false)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return
              e.preventDefault()
              e.stopPropagation()
              end(e.key === 'Enter', true)
            }}
          />
        </span>
      ) : (
        <button ref={button} type="button" aria-label={`${label}: ${value || placeholder}. Change it`} onClick={() => setText(value)}>
          <span data-none={value ? undefined : ''}>{value || placeholder}</span>
          <svg key={saved} viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" data-saved={saved ? '' : undefined} aria-hidden="true">
            <path d="M12.500 4.500 15.500 7.500 7 16H4v-3z" />
            {saved > 0 && <path d="m4 10.500 4 4 8-9" pathLength="1" />}
          </svg>
        </button>
      )}
      <span role="status" className="glass-unseen">
        {/* A space more or less, so that it is read out each time. */}
        {saved ? (saved % 2 ? 'Saved' : 'Saved\u00a0') : ''}
      </span>
    </span>
  )
}
