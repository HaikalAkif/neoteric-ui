'use client'

import { useId, useRef, useState, type DragEvent } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassDropProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  files: File[]
  onChange: (files: File[]) => void
  /** As for a file input, such as `image/*,.pdf`. */
  accept?: string
  /** Takes more than one. */
  multiple?: boolean
  /** The largest a file may be, in bytes. */
  maxSize?: number
  /** What may be dropped, in words. */
  hint?: string
  disabled?: boolean
}

const size = (bytes: number) => {
  const step = bytes < 1000 ? 0 : bytes < 1e6 ? 1 : bytes < 1e9 ? 2 : 3
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: step > 1 ? 1 : 0 }).format(bytes / 1000 ** step)} ${['bytes', 'kB', 'MB', 'GB'][step]}`
}
/** A dropped file is not checked by the browser, only a chosen one is. */
const fits = (file: File, accept?: string) =>
  !accept ||
  accept.split(',').some((part) => {
    const want = part.trim().toLowerCase()
    if (want.startsWith('.')) return file.name.toLowerCase().endsWith(want)
    return want.endsWith('/*') ? file.type.startsWith(want.slice(0, -1)) : file.type === want
  })

/** A place to drop files on, or to press and choose them. */
export function GlassDrop({ label, files, onChange, accept, multiple, maxSize, hint, disabled, className = '', ...glass }: GlassDropProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const inside = useRef(0)
  const [zone, setZone] = useState<HTMLElement | null>(null)
  const [over, setOver] = useState(false)
  const [wrong, setWrong] = useState('')

  const add = (list: FileList | File[]) => {
    const fresh = [...list]
    const bad: string[] = []
    const good = fresh.filter((file) => {
      const why = !fits(file, accept) ? 'is not a kind that fits here' : maxSize && file.size > maxSize ? `is larger than ${size(maxSize)}` : ''
      if (why) bad.push(`${file.name} ${why}.`)
      return !why
    })
    setWrong(bad.join(' '))
    if (!good.length) return
    const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
    onChange(multiple ? [...files, ...good.filter((file) => !files.some((had) => same(had, file)))] : good.slice(0, 1))
  }
  const drop = {
    onDragEnter(e: DragEvent) {
      if (disabled || !e.dataTransfer.types.includes('Files')) return
      e.preventDefault()
      inside.current++
      setOver(true)
    },
    onDragOver(e: DragEvent) {
      if (!disabled && e.dataTransfer.types.includes('Files')) e.preventDefault()
    },
    // It also runs on the way to something inside, so they are counted.
    onDragLeave() {
      if (inside.current && --inside.current === 0) setOver(false)
    },
    onDrop(e: DragEvent) {
      if (disabled) return
      e.preventDefault()
      inside.current = 0
      setOver(false)
      add(e.dataTransfer.files)
    },
  }
  return (
    <GlassPane radius={24} lensRadius={18} {...glass} className={`glass-drop ${className}`} lensOn={over ? zone : null} {...drop}>
      <label ref={setZone} className="glass-drop-zone" data-lens-on={over ? '' : undefined} data-off={disabled ? '' : undefined}>
        <input
          ref={input}
          type="file"
          className="glass-unseen"
          {...{ accept, multiple, disabled }}
          aria-describedby={hint ? `${id}-hint ${id}-wrong` : `${id}-wrong`}
          onChange={(e) => {
            add(e.target.files ?? [])
            // The same file can be chosen again after it was taken off.
            e.target.value = ''
          }}
        />
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 15V4m0 0L7.500 8.500M12 4l4.500 4.500M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <strong>{over ? 'Let go to add' : label}</strong>
        {hint && <span id={`${id}-hint`}>{hint}</span>}
      </label>
      <p id={`${id}-wrong`} role="status" className="glass-field-note" data-wrong="" hidden={!wrong}>
        {wrong}
      </p>
      {files.length > 0 && (
        <ul role="list" aria-label="Files">
          {files.map((file, i) => (
            <li key={`${file.name} ${file.size} ${file.lastModified}`}>
              <span>{file.name}</span>
              <small>{size(file.size)}</small>
              <button
                type="button"
                className="glass-icon-button"
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  onChange(files.filter((_, at) => at !== i))
                  input.current?.focus()
                }}
              >
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <path d="m4 4 8 8m0-8-8 8" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassPane>
  )
}
