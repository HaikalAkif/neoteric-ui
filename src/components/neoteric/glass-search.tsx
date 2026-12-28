'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSearchProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className'> & {
  label: string
  value: string
  onChange: (value: string) => void
  /** Runs on Enter. */
  onSearch?: (value: string) => void
  placeholder?: string
  /** How wide it opens, CSS px. */
  width?: number
}

/** A round button that opens into a search field, and closes again when it is left empty. */
export function GlassSearch({ label, value, onChange, onSearch, placeholder, width = 280, className = '', ...glass }: GlassSearchProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [asked, setAsked] = useState(false)
  const open = asked || value !== ''
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) return void (first.current = false)
    follow(420)
  }, [open])
  const show = () => {
    setAsked(true)
    input.current!.focus()
  }
  return (
    <GlassPane
      radius={24}
      {...glass}
      as="form"
      role="search"
      className={`glass-search ${className}`}
      data-open={open ? '' : undefined}
      style={{ width: open ? `min(${width}px, 100%)` : 48 }}
      onSubmit={(e) => {
        e.preventDefault()
        if (open) onSearch?.(value)
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setAsked(false)}
    >
      <button type={open ? 'submit' : 'button'} aria-label={open ? 'Search' : label} aria-expanded={open} aria-controls={id} onClick={() => open || show()}>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M9 3.5a5.500 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm4 9.5 4 4" />
        </svg>
      </button>
      <input
        ref={input}
        id={id}
        type="search"
        aria-label={label}
        placeholder={placeholder ?? label}
        value={value}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open || undefined}
        autoComplete="off"
        onFocus={() => setAsked(true)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.preventDefault()
          e.stopPropagation()
          if (value) return onChange('')
          e.currentTarget.form!.querySelector('button')!.focus()
          setAsked(false)
        }}
      />
      {value !== '' && (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => {
            onChange('')
            show()
          }}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 8 8m0-8-8 8" />
          </svg>
        </button>
      )}
    </GlassPane>
  )
}
