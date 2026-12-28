'use client'

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { compare, type GlassTableColumn } from './glass-table'

export type GlassTreeTableProps<Row extends { id: string; items?: Row[] }> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** Shown above the table, and names it. */
  label: string
  /** The first one holds the names, and is the one that is set in. */
  columns: GlassTableColumn<Row>[]
  /** A row may have `items`, which are rows too. */
  rows: Row[]
  /** The column it is in order of at first. Rows stay with what holds them. */
  sort?: { key: keyof Row & string; down?: boolean }
  /** The ids that are open at first. */
  open?: string[]
  empty?: ReactNode
}

/** A table whose rows hold more rows. */
export function GlassTreeTable<Row extends { id: string; items?: Row[] }>({ label, columns, rows, sort: first, open: start = [], empty = 'Nothing here yet', className = '', ...glass }: GlassTreeTableProps<Row>) {
  const body = useRef<HTMLTableSectionElement>(null)
  const [sort, setSort] = useState(first ?? null)
  const [open, setOpen] = useState(() => new Set(start))
  const [at, setAt] = useState<string | null>(null)
  const [near, setNear] = useState<HTMLElement | null>(null)
  const moved = useRef(false)
  const shown = useMemo(() => {
    const out: { row: Row; level: number; place: number; of: number; parent: string | null }[] = []
    const walk = (all: Row[], level: number, parent: string | null) => {
      const way = sort?.down ? -1 : 1
      const sorted = sort
        ? [...all].sort((a, b) => {
            const [x, y] = [a[sort.key], b[sort.key]]
            return compare(x, y) * (x == null || y == null ? 1 : way)
          })
        : all
      sorted.forEach((row, i) => {
        out.push({ row, level, place: i + 1, of: all.length, parent })
        if (row.items && open.has(row.id)) walk(row.items, level + 1, row.id)
      })
    }
    walk(rows, 1, null)
    return out
  }, [rows, sort, open])
  const stop = shown.some((r) => r.row.id === at) ? at : shown[0]?.row.id
  useLayoutEffect(schedule, [shown])
  useLayoutEffect(() => {
    if (!moved.current) return
    moved.current = false
    body.current!.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
  }, [at])

  const go = (id?: string | null) => {
    if (!id || id === stop) return
    moved.current = true
    setAt(id)
  }
  const fold = (id: string, to = !open.has(id)) => {
    const next = new Set(open)
    if (to) next.add(id)
    else next.delete(id)
    setOpen(next)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // Keys belong to a button or a field in a cell while that has the focus.
    if ((e.target as Element).tagName !== 'TR' || e.ctrlKey || e.metaKey || e.altKey) return
    const i = shown.findIndex((r) => r.row.id === stop)
    const { row, parent } = shown[i]
    const isOpen = !!row.items && open.has(row.id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(shown[i + 1]?.row.id),
      ArrowUp: () => go(shown[i - 1]?.row.id),
      Home: () => go(shown[0].row.id),
      End: () => go(shown.at(-1)!.row.id),
      ArrowRight: () => (row.items && !isOpen ? fold(row.id, true) : isOpen && row.items!.length ? go(shown[i + 1].row.id) : undefined),
      ArrowLeft: () => (isOpen ? fold(row.id, false) : go(parent)),
      Enter: () => row.items && fold(row.id),
      ' ': () => row.items && fold(row.id),
    }
    if (!keys[e.key]) return
    e.preventDefault()
    keys[e.key]()
  }
  return (
    <GlassPane radius={22} lensRadius={11} {...glass} className={`glass-table glass-tree-table ${className}`} lensOn={near?.isConnected ? near : null}>
      <div className="glass-table-box" onScroll={schedule}>
        <table role="treegrid" aria-label={label}>
          <caption>{label}</caption>
          <thead>
            <tr>
              {columns.map(({ key, title, align, sorts = true }) => {
                const on = sort?.key === key
                return (
                  <th key={key} scope="col" data-align={align} aria-sort={on ? (sort.down ? 'descending' : 'ascending') : undefined}>
                    {sorts ? (
                      <button type="button" onClick={() => setSort({ key, down: on && !sort.down })}>
                        {title}
                        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M8 13V3M4 7l4-4 4 4" />
                        </svg>
                      </button>
                    ) : (
                      title
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody ref={body} onKeyDown={onKeyDown} onPointerLeave={() => setNear(null)}>
            {shown.map(({ row, level, place, of }) => (
              <tr
                key={row.id}
                data-row={row.id}
                data-lens-on={near?.dataset.row === row.id ? '' : undefined}
                data-holds={row.items ? '' : undefined}
                aria-level={level}
                aria-posinset={place}
                aria-setsize={of}
                aria-expanded={row.items ? open.has(row.id) : undefined}
                tabIndex={row.id === stop ? 0 : -1}
                onFocus={(e) => {
                  setAt(row.id)
                  if (e.target === e.currentTarget && e.target.matches(':focus-visible')) setNear(e.currentTarget)
                }}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(e.currentTarget)}
                onClick={(e) => row.items && !(e.target as Element).closest('a, button, input') && fold(row.id)}
              >
                {columns.map(({ key, align, show }, i) => {
                  const cell = show ? show(row) : String(row[key] ?? '–')
                  return i === 0 ? (
                    <th key={key} scope="row" data-align={align} style={{ '--level': level - 1 } as CSSProperties}>
                      <div>
                        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          {row.items && <path d="m6 3.5 4.5 4.5L6 12.5" />}
                        </svg>
                        {cell}
                      </div>
                    </th>
                  ) : (
                    <td key={key} role="gridcell" data-align={align}>
                      {cell}
                    </td>
                  )
                })}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length} className="glass-table-none">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassPane>
  )
}
