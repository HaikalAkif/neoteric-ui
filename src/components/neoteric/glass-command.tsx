'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { fromBackdrop } from './engine/backdrop'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type Command = { id: string; label: string; group: string; hint?: string; words?: string; run: () => void }

export type GlassCommandProps = Omit<GlassPaneProps, 'children' | 'lensOn'> & {
  open: boolean
  onClose: () => void
  commands: Command[]
  placeholder?: string
}

/** Type to find an action, Enter to run it. The lens marks the one that will run. */
export function GlassCommand({ open, onClose, commands, placeholder = 'Type a command', className = '', ...pane }: GlassCommandProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [text, setText] = useState('')
  const [at, setAt] = useState(0)
  const [row, setRow] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const el = dialog.current!
    if (open && !el.open) {
      setText('')
      setAt(0)
      el.showModal()
    } else if (!open && el.open) el.close()
  }, [open])

  const found = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean)
    return commands.filter((c) => words.every((w) => `${c.label} ${c.group} ${c.words ?? ''}`.toLowerCase().includes(w)))
  }, [text, commands])
  const current = Math.min(at, found.length - 1)

  const run = (command?: Command) => {
    if (!command) return
    onClose()
    command.run()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    // Enter also ends a word that is written with an input method.
    if (e.nativeEvent.isComposing) return
    const to = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: found.length - 1 }[e.key]
    if (e.key === 'Enter') {
      e.preventDefault()
      run(found[current])
    } else if (to !== undefined && found.length) {
      e.preventDefault()
      const next = (to + found.length) % found.length
      setAt(next)
      document.getElementById(`${id}-${found[next].id}`)?.scrollIntoView({ block: 'nearest' })
    }
  }

  return (
    <dialog ref={dialog} className={`glass-command ${className}`} aria-label="Commands" onClose={onClose} {...fromBackdrop(onClose)}>
      <GlassPane radius={22} lensRadius={12} {...pane} present={open} lensOn={open && found.length ? row : null}>
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={found[current] ? `${id}-${found[current].id}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setAt(0)
          }}
          onKeyDown={onKeyDown}
        />
        <div role="listbox" id={`${id}-list`} aria-label="Commands" className="glass-command-list">
          {found.map((c, i) => (
            <div
              key={c.id}
              id={`${id}-${c.id}`}
              ref={i === current ? setRow : undefined}
              role="option"
              aria-selected={i === current}
              data-lens-on={i === current ? '' : undefined}
              onPointerMove={() => setAt(i)}
              onClick={() => run(c)}
            >
              <span>{c.label}</span>
              <small>{c.hint ?? c.group}</small>
            </div>
          ))}
        </div>
        <div role="status">{!found.length && <p className="glass-command-none">Nothing matches “{text}”.</p>}</div>
      </GlassPane>
    </dialog>
  )
}
