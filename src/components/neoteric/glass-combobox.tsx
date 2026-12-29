'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { GlassInput } from './glass-input'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassComboboxProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  label: string
  options: { value: string; label: string }[]
  value: string | null
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  /** What is wrong. It takes the place of the hint. */
  error?: string
  /** Shown when nothing fits what was typed. */
  empty?: string
  /** Sends the value with a form. */
  name?: string
  disabled?: boolean
  className?: string
}

/** One choice from a long list, found by typing part of it. */
export function GlassCombobox({ label, options, value, onChange, placeholder = 'Type to find', hint, error, empty = 'Nothing fits that', name, disabled, className = '', ...glass }: GlassComboboxProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  /** What was typed, or null while the chosen one is shown. */
  const [typed, setTyped] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [row, setRow] = useState<HTMLElement | null>(null)

  const chosen = options.find((o) => o.value === value)
  const wanted = (typed ?? '').trim().toLowerCase()
  const found = wanted ? options.filter((o) => o.label.toLowerCase().includes(wanted)) : options

  const show = () => {
    if (open || disabled) return
    setAt(Math.max(0, found.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    setTyped(null)
  }
  const take = (i: number) => {
    const option = found[i]
    if (!option) return
    close()
    if (option.value !== value) onChange(option.value)
  }

  useLayoutEffect(() => {
    if (!open) return setRow(null)
    keepOnScreen(list.current!)
    follow(300)
  }, [open])
  useLayoutEffect(() => {
    if (!open) return
    const element = list.current!.querySelectorAll<HTMLElement>('[role=option]')[at] ?? null
    setRow(element)
    element?.scrollIntoView({ block: 'nearest' })
    // The list is as tall as what was found.
    follow(50)
  }, [open, at, typed])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && close()
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      return show()
    }
    const count = found.length
    const act = {
      ArrowDown: () => count && setAt((at + 1) % count),
      ArrowUp: () => count && setAt((at - 1 + count) % count),
      Enter: () => take(at),
      Escape: close,
    }[e.key]
    if (!act) return
    e.preventDefault()
    e.stopPropagation()
    act()
  }

  return (
    <div ref={root} className={`glass-select ${className}`}>
      <GlassInput
        {...glass}
        label={label}
        hint={hint}
        error={error}
        placeholder={placeholder}
        disabled={disabled}
        value={typed ?? chosen?.label ?? ''}
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && found[at] ? `${id}-${at}` : undefined}
        onChange={(e) => {
          setTyped(e.target.value)
          setAt(0)
          setOpen(true)
        }}
        onClick={show}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={close}
        onKeyDown={onKeyDown}
        end={
          <span
            className="glass-chevron"
            aria-hidden="true"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              if (open) return close()
              root.current!.querySelector('input')!.focus()
              show()
            }}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        }
      />
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      {open && (
        <GlassPane ref={list} id={`${id}-list`} role="listbox" aria-label={label} radius={20} lensRadius={12} {...glass} className="glass-pop glass-list" lensOn={row} onPointerDown={(e) => e.preventDefault()}>
          <div className="glass-list-scroll" onScroll={() => follow(50)}>
            {found.map((option, i) => (
              <div key={option.value} id={`${id}-${i}`} role="option" aria-selected={option.value === value} data-lens-on={i === at ? '' : undefined} onPointerMove={() => i !== at && setAt(i)} onClick={() => take(i)}>
                <span>{option.label}</span>
                {option.value === value && (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m3 8.5 3.5 3.5L13 5" />
                  </svg>
                )}
              </div>
            ))}
            {!found.length && <p>{empty}</p>}
          </div>
        </GlassPane>
      )}
      <span className="glass-unseen" role="status">
        {open && typed !== null ? `${found.length} found` : ''}
      </span>
    </div>
  )
}
