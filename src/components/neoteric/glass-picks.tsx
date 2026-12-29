'use client'

import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { follow } from './engine/follow'
import { keepOnScreen } from './engine/place'
import { schedule } from './engine/renderer'
import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'
import type { GlassOption } from './glass-select'

export type GlassPicksProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain'> & {
  label: string
  options: GlassOption[]
  value: string[]
  onChange: (value: string[]) => void
  /** Shown while nothing is chosen. */
  placeholder?: string
  /** The most that can be chosen. */
  max?: number
  /** Sends the values with a form, one after the other. */
  name?: string
  disabled?: boolean
  className?: string
}

/** Several choices from a list. It stays open while they are ticked, and the field says what was taken. */
export function GlassPicks({ label, options, value, onChange, placeholder = 'Choose', max = Infinity, name, disabled, className = '', ...glass }: GlassPicksProps) {
  const inside = useContext(InPane)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [row, setRow] = useState<HTMLElement | null>(null)
  const chosen = options.filter((o) => value.includes(o.value))
  const shut = (o: GlassOption) => !!o.disabled || (value.length >= max && !value.includes(o.value))
  const flip = (i: number) => {
    const o = options[i]
    if (!o || shut(o)) return
    onChange(value.includes(o.value) ? value.filter((v) => v !== o.value) : [...value, o.value])
  }
  const show = () => {
    setAt(Math.max(0, options.findIndex((o) => value.includes(o.value))))
    setOpen(true)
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
    if (!open) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return
      e.preventDefault()
      return show()
    }
    if (e.key === 'Tab') return setOpen(false)
    if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const order = [...options.keys()]
      const found = [...order.slice(at + 1), ...order.slice(0, at + 1)].find((i) => options[i].label.toLowerCase().startsWith(e.key.toLowerCase()))
      return found === undefined ? undefined : setAt(found)
    }
    const act = { ArrowDown: () => setAt(Math.min(options.length - 1, at + 1)), ArrowUp: () => setAt(Math.max(0, at - 1)), Home: () => setAt(0), End: () => setAt(options.length - 1), Enter: () => flip(at), ' ': () => flip(at), Escape: () => setOpen(false) }[e.key]
    if (!act) return
    e.preventDefault()
    e.stopPropagation()
    act()
  }
  const face = (
    <>
      <span id={`${id}-label`} className="glass-field-label">
        {label}
      </span>
      <span id={`${id}-value`} className="glass-field-value">
        {chosen.length ? chosen.map((o) => o.label).join(', ') : placeholder}
      </span>
      <span className="glass-picks-end" aria-hidden="true">
        {chosen.length > 1 && <b key={chosen.length}>{chosen.length}</b>}
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 6 4 4 4-4" />
        </svg>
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
    'aria-describedby': `${id}-value`,
    'aria-activedescendant': open ? `${id}-${at}` : undefined,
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
    <div ref={root} className={`glass-select glass-picks ${className}`}>
      {inside ? (
        <button {...trigger}>{face}</button>
      ) : (
        <GlassPane as="button" radius={18} {...glass} {...(trigger as object)} className={trigger.className}>
          {face}
        </GlassPane>
      )}
      {name && value.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
      {open && (
        <GlassPane ref={list} id={`${id}-list`} role="listbox" aria-multiselectable="true" aria-labelledby={`${id}-label`} radius={20} lensRadius={12} {...glass} className="glass-pop glass-list" lensOn={row}>
          <div role="presentation" className="glass-list-scroll" data-tall="" onScroll={schedule}>
            {options.map((o, i) => {
              const on = value.includes(o.value)
              return (
                <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={on} aria-disabled={shut(o) || undefined} data-lens-on={i === at ? '' : undefined} onPointerDown={(e) => e.preventDefault()} onPointerMove={() => i !== at && setAt(i)} onClick={() => flip(i)}>
                  <span>{o.label}</span>
                  <i className="glass-picks-box" data-on={on ? '' : undefined} aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 8.500 3.500 3.500L13 5" pathLength="1" />
                    </svg>
                  </i>
                </div>
              )
            })}
          </div>
        </GlassPane>
      )}
    </div>
  )
}
