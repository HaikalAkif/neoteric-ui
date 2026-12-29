'use client'

import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { schedule } from './engine/renderer'
import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassOption = { value: string; label: string; disabled?: boolean }
export type GlassSelectProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  label: string
  options: GlassOption[]
  value: string | null
  onChange: (value: string) => void
  /** Shown while nothing is chosen. */
  placeholder?: string
  /** A line of help under the value. */
  hint?: string
  /** What is wrong. It takes the place of the hint. */
  error?: string
  /** Sends the value with a form. */
  name?: string
  disabled?: boolean
  className?: string
}

/** One choice from a list. The lens marks the option that Enter would take. */
export function GlassSelect({ label, options, value, onChange, placeholder = 'Choose', hint, error, name, disabled, className = '', ...glass }: GlassSelectProps) {
  const inside = useContext(InPane)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const [row, setRow] = useState<HTMLElement | null>(null)

  const show = () => {
    const chosen = options.findIndex((o) => o.value === value)
    setAt(chosen >= 0 ? chosen : options.findIndex((o) => !o.disabled))
    setOpen(true)
  }
  const take = (i: number) => {
    const option = options[i]
    if (!option || option.disabled) return
    setOpen(false)
    if (option.value !== value) onChange(option.value)
  }
  /** The next option that can be chosen, from `from` in steps of `by`. */
  const next = (from: number, by: number) => {
    let i = from
    while (options[i]?.disabled) i += by
    return options[i] ? i : at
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
  }, [open, at])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = performance.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now }
      const found = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text))
      if (found < 0) return
      if (!open) setOpen(true)
      return setAt(found)
    }
    if (!open) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return
      e.preventDefault()
      return show()
    }
    if (e.key === 'Tab') return take(at)
    const act = {
      ArrowDown: () => setAt(next(at + 1, 1)),
      ArrowUp: () => setAt(next(at - 1, -1)),
      Home: () => setAt(next(0, 1)),
      End: () => setAt(next(options.length - 1, -1)),
      Enter: () => take(at),
      ' ': () => take(at),
      Escape: () => setOpen(false),
    }[e.key]
    if (!act) return
    e.preventDefault()
    e.stopPropagation()
    act()
  }

  const chosen = options.find((o) => o.value === value)
  const note = error || hint
  const face = (
    <>
      <span id={`${id}-label`} className="glass-field-label">
        {label}
      </span>
      <span id={`${id}-value`} className="glass-field-value">
        {chosen?.label ?? placeholder}
      </span>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m4 6 4 4 4-4" />
      </svg>
      <span id={`${id}-note`} className="glass-field-note" hidden={!note}>
        {note}
      </span>
    </>
  )
  const trigger = {
    type: 'button',
    role: 'combobox',
    disabled,
    'aria-haspopup': 'listbox',
    'aria-expanded': open,
    'aria-controls': open ? `${id}-list` : undefined,
    'aria-labelledby': `${id}-label`,
    'aria-describedby': note ? `${id}-value ${id}-note` : `${id}-value`,
    'aria-invalid': error ? true : undefined,
    'data-error': error ? '' : undefined,
    'aria-activedescendant': open && at >= 0 ? `${id}-${at}` : undefined,
    className: 'glass-field glass-select-button',
    // Safari does not focus a button that is pressed, and the keys are heard here.
    onClick: (e: { currentTarget: HTMLElement }) => {
      e.currentTarget.focus()
      if (open) setOpen(false)
      else show()
    },
    onKeyDown,
  } as const
  return (
    <div ref={root} className={`glass-select ${className}`}>
      {inside ? (
        <button {...trigger}>{face}</button>
      ) : (
        <GlassPane as="button" radius={18} {...glass} {...(trigger as object)} className={trigger.className}>
          {face}
        </GlassPane>
      )}
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      {open && (
        <GlassPane ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} radius={20} lensRadius={12} {...glass} className="glass-pop glass-list" lensOn={row}>
          <div role="presentation" className="glass-list-scroll" data-tall="" onScroll={schedule}>
            {options.map((option, i) => (
              <div
                key={option.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled || undefined}
                data-lens-on={i === at ? '' : undefined}
                onPointerDown={(e) => e.preventDefault()}
                onPointerMove={() => !option.disabled && i !== at && setAt(i)}
                onClick={() => take(i)}
              >
                <span>{option.label}</span>
                {option.value === value && (
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m3 8.5 3.5 3.5L13 5" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </GlassPane>
      )}
    </div>
  )
}
